<script setup lang="ts">
/** Simple wizard step 3 · Who owns it & what is done? Owner, actions, residual level; decision, costs and review under Advanced detail. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, isAboveAppetite, createAction, rupiahLevel } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { setRiskField, inputValue, probabilityRangeLabel, markFormTouched } from '../../model/risk-form'
import { LIKELIHOOD_WORDS, IMPACT_WORDS, setSimpleLikelihood } from '../../model/simple-wizard'
import RiskForm from '../RiskForm.vue'
import MonthSelect from '../sections/MonthSelect.vue'
import AdvancedDetail from './AdvancedDetail.vue'
import LevelButtons from './LevelButtons.vue'

const props = defineProps<{ risk: any }>()

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const form = computed(() => viewState.value.excelForm || ({} as any))
const isResidualPicked = computed(() => !form.value.nw || !!form.value.rk)
const minimumResidualImpact = computed(() => rupiahLevel(props.risk.rrp))

const needsAction = computed(() => isAboveAppetite(props.risk)
  && !props.risk.acts.some((action: any) => action.k !== 'ctl' && localize(action.n).trim()))

function setActionField(actionIndex: number, field: string, event: Event) {
  const action = props.risk.acts[actionIndex]
  const value = inputValue(event)
  action[field] = field === 'e' ? +value : value

  if (field === 'e') {
    action.pl = action.pl.map((_planned: any, monthIndex: number) => (monthIndex + 1 >= action.s && monthIndex + 1 <= action.e ? 1 : 0))
  }
}

function addAction() {
  const action: any = createAction('', '', 0, registerState.value.period + 1, 12, Array(12).fill(0), Array(12).fill(0))

  if (props.risk.st === 'Approved') {
    action.add = 1
  }

  props.risk.acts.push(action)
}

function setResidualImpact(level: number) {
  props.risk.rI = Math.max(level, minimumResidualImpact.value)
  markFormTouched('rk')
}
</script>

<template>
  <div class="row">
    <label class="f">
      <span>{{ translate('owner') }}</span>
      <input
        data-field="owner"
        :value="risk.owner || ''"
        @change="setRiskField(risk, 'owner', $event)"
      >
    </label>
    <label class="f">
      <span>{{ translate('ownerPos') }}</span>
      <input
        :value="localize(risk.pos)"
        @change="setRiskField(risk, 'pos', $event)"
      >
    </label>
  </div>

  <label class="f">
    <span>{{ pickLanguage('Owner e-mail (optional)|E-mail pemilik (opsional)') }}</span>
    <input
      type="email"
      :value="risk.em || ''"
      @change="setRiskField(risk, 'em', $event)"
    >
  </label>

  <h3 class="mt-[10px] mx-0 mb-[6px]">{{ pickLanguage('What will be done?|Apa tindakannya?') }}</h3>
  <div
    v-for="(action, actionIndex) in risk.acts"
    :key="actionIndex"
    class="row items-end"
  >
    <label class="f flex-[3]">
      <span>{{ pickLanguage('Action|Tindakan') }} {{ actionIndex + 1 }}</span>
      <input
        :value="localize(action.n)"
        @change="setActionField(actionIndex, 'n', $event)"
      >
    </label>
    <label class="f">
      <span>PIC</span>
      <input
        :value="action.ow || ''"
        @change="setActionField(actionIndex, 'ow', $event)"
      >
    </label>
    <label class="f">
      <span>{{ pickLanguage('Done by|Selesai') }}</span>
      <MonthSelect
        :month="action.e"
        @change="setActionField(actionIndex, 'e', $event)"
      />
    </label>
    <AppButton
      size="small"
      variant="danger"
      class="mb-[12px]"
      @click="risk.acts.splice(actionIndex, 1)"
    >
      {{ translate('remove') }}
    </AppButton>
  </div>

  <AppButton
    size="small"
    @click="addAction()"
  >
    {{ pickLanguage('+ Add action|+ Tambah tindakan') }}
  </AppButton>
  <p
    v-if="needsAction"
    class="sm text-err"
  >
    {{ pickLanguage('Above appetite: add at least one action.|Di atas selera: tambahkan minimal satu tindakan.') }}
  </p>

  <h3 class="mt-[14px] mx-0 mb-[6px]">{{ pickLanguage('After the actions, how likely?|Setelah tindakan, seberapa mungkin?') }}</h3>
  <LevelButtons
    :words="LIKELIHOOD_WORDS"
    :selected="isResidualPicked ? risk.rP : 0"
    :subtitle="probabilityRangeLabel"
    @select="setSimpleLikelihood(risk, 'rpp', $event)"
  />

  <h3 class="mt-[10px] mx-0 mb-[6px]">{{ pickLanguage('After the actions, how big?|Setelah tindakan, seberapa besar?') }}</h3>
  <LevelButtons
    :words="IMPACT_WORDS"
    :selected="isResidualPicked ? risk.rI : 0"
    :subtitle="(levelIndex) => 'I' + (levelIndex + 1)"
    :minimum="minimumResidualImpact"
    @select="setResidualImpact($event)"
  />

  <AdvancedDetail
    :step-index="2"
    :title="pickLanguage('decision, strategy, costs, residual Rp, review dates|keputusan, strategi, biaya, Rp residual, tanggal kajian')"
  >
    <RiskForm
      :steps="[5, 6, 7]"
      in-excel-form
    />
    <div class="row">
      <label class="f">
        <span>{{ pickLanguage('Next review date|Tanggal review selanjutnya') }}</span>
        <input
          type="date"
          :value="risk.nrv || ''"
          @change="setRiskField(risk, 'nrv', $event)"
        >
      </label>
      <label class="f">
        <span>{{ pickLanguage('Registration date|Tanggal registrasi') }}</span>
        <input
          type="date"
          :value="risk.rd || ''"
          @change="setRiskField(risk, 'rd', $event)"
        >
      </label>
    </div>
    <label class="f">
      <span>{{ pickLanguage('Review comments|Komentar kajian') }}</span>
      <textarea
        :value="risk.rv || ''"
        @change="setRiskField(risk, 'rv', $event)"
      ></textarea>
    </label>
  </AdvancedDetail>
</template>
