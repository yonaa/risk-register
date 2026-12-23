<script setup lang="ts">
/** Simple wizard step 1 · What is the risk? Unit, objective, event, causes and category; KRIs and controls under Advanced detail. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, riskUnits, objectiveById, logAudit } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { setRiskField, inputValue } from '../../model/risk-form'
import RiskForm from '../RiskForm.vue'
import AdvancedDetail from './AdvancedDetail.vue'

const props = defineProps<{ risk: any }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const objective = computed(() => objectiveById(props.risk.o))

function setObjective(event: Event) {
  if (objective.value) {
    objective.value.n = inputValue(event)
    logAudit('Edit objective', props.risk.code)
  }
}

function setCause(causeIndex: number, event: Event) {
  props.risk.ca[causeIndex] = inputValue(event)
}
</script>

<template>
  <label class="f">
    <span>{{ translate('unit') }}</span>
    <select
      :value="risk.u"
      @change="setRiskField(risk, 'u', $event)"
    >
      <option
        v-for="orgUnit in riskUnits()"
        :key="orgUnit.id"
        :value="orgUnit.id"
      >
        {{ localize(orgUnit.n) }}
      </option>
    </select>
  </label>

  <label class="f">
    <span>{{ pickLanguage('Objective (with a number)|Sasaran (memuat angka)') }}</span>
    <input
      data-field="objective"
      :value="localize(objective?.n)"
      :placeholder="pickLanguage('e.g. Ship 97% of orders on time in 2026|mis. Mengirim 97% pesanan tepat waktu di 2026')"
      @change="setObjective($event)"
    >
  </label>

  <label class="f">
    <span>{{ pickLanguage('What could happen?|Apa yang bisa terjadi?') }}</span>
    <textarea
      data-field="event"
      :value="localize(risk.ev)"
      @change="setRiskField(risk, 'ev', $event)"
    ></textarea>
    <small>{{ pickLanguage('An uncertain event that blocks the objective.|Peristiwa tidak pasti yang menghambat sasaran.') }}</small>
  </label>

  <template
    v-for="(cause, causeIndex) in risk.ca"
    :key="causeIndex"
  >
    <label class="f">
      <span>{{ pickLanguage('Why could it happen?|Mengapa bisa terjadi?') }}<template v-if="risk.ca.length > 1"> {{ causeIndex + 1 }}</template></span>
      <textarea
        data-field="cause"
        :value="localize(cause)"
        @change="setCause(causeIndex, $event)"
      ></textarea>
    </label>
    <AppButton
      v-if="risk.ca.length > 1"
      size="small"
      variant="danger"
      class="-mt-[6px] mb-[8px]"
      @click="risk.ca.splice(causeIndex, 1)"
    >
      {{ translate('remove') }}
    </AppButton>
  </template>

  <AppButton
    size="small"
    class="mb-[10px]"
    @click="risk.ca.push('')"
  >
    {{ pickLanguage('+ Add cause|+ Tambah penyebab') }}
  </AppButton>

  <label class="f">
    <span>{{ translate('cat') }}</span>
    <select
      :value="risk.cat"
      @change="setRiskField(risk, 'cat', $event)"
    >
      <option
        v-for="category in registerState.cats"
        :key="category.id"
        :value="category.id"
      >
        {{ localize(category.n) }}
      </option>
    </select>
  </label>

  <AdvancedDetail
    :step-index="0"
    :title="pickLanguage('KRI, existing controls|KRI, kontrol existing')"
  >
    <RiskForm
      :steps="[2, 3]"
      in-excel-form
    />
  </AdvancedDetail>
</template>
