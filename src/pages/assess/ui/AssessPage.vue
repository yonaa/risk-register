<script setup lang="ts">
/**
 * Risk form page: steps on the left, the open step in the middle, the live result on the right.
 * Complete mode has 8 steps, Simple mode 4. A new risk (viewState.excelForm.nw) is a draft from
 * the start; Cancel removes it, leaving the page keeps it unless nothing was typed.
 */
import { computed, nextTick, onBeforeUnmount, ref, watchEffect } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  pickLanguage,
  localize,
  treatmentTerm,
  unitName,
  currentUser,
  roleName,
  hasPermission,
  currentRisk,
  isSimpleMode,
  setInterfaceMode,
  StatusBadge,
} from '@/entities/risk'
import {
  addRisk,
  leaveExcelForm,
  discardExcelForm,
  saveExcelForm,
  RiskForm,
  RiskExtraFields,
  InitialStatusFields,
  ResultPanel,
  SimpleForm,
  SIMPLE_STEPS,
  FormErrors,
  DiscardBar,
} from '@/features/risk-form'
import { AppButton, Icon } from '@/shared/ui'
import StepSummary from './StepSummary.vue'

const router = useRouter()

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const FULL_STEP_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']

const SIMPLE_STEP_NOTES = [
  'Objective, event & cause|Sasaran, kejadian & penyebab',
  'Level shows by itself|Tingkat muncul otomatis',
  'Owner & actions|Pemilik & tindakan',
  'Check, then submit|Periksa, lalu ajukan',
]

/** Opened without a risk: take the first Draft (or first risk); no risks at all: back to the register. */
watchEffect(() => {
  const risks = registerState.value.risks

  if (!risks.length) {
    router.replace('/register')
    return
  }

  if (!currentRisk()) {
    viewState.value.editCode = (risks.find((candidate: any) => candidate.st === 'Draft') || risks[0]).code
  }

  if (viewState.value.excelForm?.code !== viewState.value.editCode) {
    viewState.value.excelForm = { code: viewState.value.editCode, nw: 0, no: null, ask: 0, err: null }
  }
})

onBeforeRouteLeave(() => {
  leaveExcelForm()
})

onBeforeUnmount(() => {
  viewState.value.excelForm = null
})

const risk = computed(() => currentRisk())
const form = computed(() => viewState.value.excelForm || ({} as any))
const isSimple = computed(() => isSimpleMode())
const canEdit = computed(() => hasPermission('risk', viewState.value.editCode))
const canSubmit = computed(() => risk.value.st === 'Draft' || risk.value.st === 'Returned')

const steps = computed(() => (isSimple.value
  ? SIMPLE_STEPS.map((title, index) => ({ title: pickLanguage(title), note: pickLanguage(SIMPLE_STEP_NOTES[index]) }))
  : FULL_STEP_KEYS.map((key, index) => ({ title: index === 6 ? treatmentTerm() : translate(key), note: translate(key + 'd') }))))

const step = computed(() => (isSimple.value ? form.value.st || 0 : viewState.value.step))
const lastStep = computed(() => steps.value.length - 1)

const errorBox = ref<HTMLElement>()

function goToStep(stepIndex: number) {
  if (isSimple.value) {
    form.value.st = stepIndex
  } else {
    viewState.value.step = stepIndex
  }

  viewState.value.error = ''
  scrollTo(0, 0)
}

function pickRisk(event: Event) {
  const code = (event.target as HTMLSelectElement).value

  leaveExcelForm()
  viewState.value.editCode = code
  viewState.value.error = ''
}

function cancel() {
  if (form.value.nw) {
    form.value.ask = 1
    scrollTo(0, 0)
    return
  }

  router.push('/detail/' + encodeURIComponent(risk.value.code))
}

function discard() {
  discardExcelForm()
  router.push('/register')
}

function save(isSubmit: boolean) {
  if (!saveExcelForm(isSubmit)) {
    nextTick(() => errorBox.value?.scrollIntoView({ block: 'center' }))
  }
}
</script>

<template>
  <template v-if="risk">
    <div class="top">
      <div>
        <h1>{{ form.nw ? translate('addRisk') : translate('input') }} · {{ risk.code }} <StatusBadge :status="risk.st" /></h1>
        <p class="sub">
          {{ [localize(risk.ev) || pickLanguage('New risk|Risiko baru'), unitName(risk.u), risk.owner, localize(risk.pos)].filter(Boolean).join(' · ') }}
        </p>
      </div>

      <template v-if="!isSimple && !form.nw">
        <label class="f m-0 flex-[0_1_260px]">
          <span>{{ translate('code') }}</span>

          <select
            :value="risk.code"
            @change="pickRisk"
          >
            <option
              v-for="riskOption in registerState.risks"
              :key="riskOption.code"
              :value="riskOption.code"
            >
              {{ riskOption.code + ' · ' + localize(riskOption.ev).slice(0, 40) }}
            </option>
          </select>
        </label>

        <AppButton
          v-if="hasPermission('new')"
          variant="primary"
          @click="addRisk()"
        >
          <Icon name="plus" />{{ translate('addRisk') }}
        </AppButton>
      </template>
    </div>

    <DiscardBar
      v-if="form.ask"
      class="mb-[14px]"
      :message="pickLanguage('Discard this new risk? Everything in the form is removed.|Buang risiko baru ini? Semua isian di form dihapus.')"
      @keep="form.ask = 0"
      @discard="discard()"
    />

    <div ref="errorBox">
      <FormErrors
        v-if="form.err"
        class="mb-[14px]"
        :errors="form.err"
      />
    </div>

    <div
      v-if="!canEdit"
      class="alert w mb-[14px]"
    >
      <Icon name="lock" /> {{ translate('roView', { u: currentUser().n, r: roleName(currentUser().r) }) }}
    </div>

    <div class="wz">
      <div
        class="steps"
        role="group"
        :aria-label="pickLanguage('Steps|Langkah')"
      >
        <button
          v-for="(formStep, stepIndex) in steps"
          :key="stepIndex"
          type="button"
          :class="{ on: stepIndex === step, done: stepIndex < step }"
          :aria-current="stepIndex === step ? 'step' : undefined"
          @click="goToStep(stepIndex)"
        >
          <span class="no">{{ stepIndex < step ? '✓' : stepIndex + 1 }}</span>
          <span>{{ formStep.title }}<small>{{ formStep.note }}</small></span>
        </button>

        <a
          v-if="isSimple"
          href="javascript:void 0"
          class="sm block p-[16px]"
          @click="setInterfaceMode('complete')"
        >{{ pickLanguage('All fields (Complete mode)|Semua isian (mode Lengkap)') }} →</a>
      </div>

      <SimpleForm
        v-if="isSimple"
        :risk="risk"
        :step="step"
      />

      <div
        v-else
        class="wzb"
      >
        <StepSummary
          v-if="step === 4"
          :risk="risk"
        />

        <RiskForm :steps="[step]" />

        <template v-if="step === 0">
          <div class="card">
            <h2>{{ translate('owner') }}</h2>
            <RiskExtraFields
              :risk="risk"
              part="owner"
            />
          </div>
          <div class="card">
            <h2>{{ translate('status') }}</h2>
            <RiskExtraFields
              :risk="risk"
              part="status"
            />
          </div>
        </template>

        <div
          v-else-if="step === 4"
          class="card"
        >
          <fieldset
            :disabled="!canEdit"
            class="contents"
          >
            <InitialStatusFields :risk="risk" />
          </fieldset>
        </div>

        <div
          v-else-if="step === 6"
          class="card"
        >
          <RiskExtraFields
            :risk="risk"
            part="done"
          />
        </div>

        <div
          v-else-if="step === 7"
          class="card"
        >
          <h2>{{ pickLanguage('Review|Kajian') }}</h2>
          <RiskExtraFields
            :risk="risk"
            part="review"
          />
        </div>
      </div>

      <ResultPanel :risk="risk" />
    </div>

    <div class="foot">
      <AppButton
        v-if="step"
        @click="goToStep(step - 1)"
      >
        ← {{ steps[step - 1].title }}
      </AppButton>

      <span class="dim sm">{{ translate('autosaved') }}</span>

      <AppButton @click="cancel()">
        {{ form.nw ? translate('cancel') : translate('close') }}
      </AppButton>

      <AppButton
        v-if="canEdit"
        @click="save(false)"
      >
        <Icon name="save" />{{ translate('regSave') }}
      </AppButton>

      <AppButton
        v-if="step < lastStep"
        variant="primary"
        @click="goToStep(step + 1)"
      >
        {{ steps[step + 1].title }} →
      </AppButton>
      <AppButton
        v-else-if="canEdit && canSubmit"
        variant="primary"
        @click="save(true)"
      >
        {{ translate('submit') }}
      </AppButton>
    </div>
  </template>
</template>
