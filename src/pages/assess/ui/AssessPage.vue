<script setup lang="ts">
/**
 * Assess: 8-step wizard for one risk (identify → treatment → residual) with a live result panel.
 * Only used when the input form is set to the previous layout (registerState.form = 'wizard');
 * the default is the full popup (RiskExcelDialog).
 */
import { computed, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  treatmentTerm,
  unitName,
  currentUser,
  roleName,
  logAudit,
  toast,
  hasPermission,
  currentRisk,
  StatusBadge,
} from '@/entities/risk'
import { openRegister, RiskForm, ResultPanel } from '@/features/risk-form'
import { AppButton, Icon, Hint } from '@/shared/ui'

const router = useRouter()

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

/** [title, description] i18n keys per wizard step. */
const STEPS = [
  ['s1', 's1d'],
  ['s2', 's2d'],
  ['s3', 's3d'],
  ['s4', 's4d'],
  ['s5', 's5d'],
  ['s6', 's6d'],
  ['s7', 's7d'],
  ['s8', 's8d'],
]

const LAST_STEP = STEPS.length - 1

/** No risk picked: take the first Draft (or first risk); no risks at all → register popup. */
watchEffect(() => {
  if (currentRisk()) {
    return
  }

  const risks = registerState.value.risks

  if (!risks.length) {
    openRegister()
    router.replace('/register')

    return
  }

  const firstDraft = risks.find((risk: any) => risk.st === 'Draft')

  viewState.value.editCode = (firstDraft || risks[0]).code
})

const risk = computed(() => currentRisk())
const isIndonesian = computed(() => registerState.value.lang === 'id')
const canEdit = computed(() => hasPermission('risk', viewState.value.editCode))
const canSubmit = computed(() => (risk.value.st === 'Draft' || risk.value.st === 'Returned') && canEdit.value)

const stepName = (stepIndex: number) => (stepIndex === 6 ? treatmentTerm() : translate(STEPS[stepIndex][0]))

function goToStep(stepIndex: number) {
  viewState.value.step = stepIndex
  viewState.value.error = ''
  scrollTo(0, 0)
}

function pickRisk(event: Event) {
  viewState.value.editCode = (event.target as HTMLSelectElement).value
  viewState.value.error = ''
}

function submitRisk() {
  const submittedRisk = risk.value

  submittedRisk.st = 'Submitted'
  logAudit('Submit', submittedRisk.code)
  toast(submittedRisk.code + ' → ' + translate('Submitted'))
  router.push('/approval')
}
</script>

<template>
  <template v-if="risk">
    <div class="top">
      <div>
        <h1>{{ translate('input') }} · {{ risk.code }} <StatusBadge :status="risk.st" /></h1>
        <p class="sub">
          {{ localize(risk.ev) || '—' }} · {{ unitName(risk.u) }} · {{ risk.owner || '' }} · {{ localize(risk.pos) }}
        </p>
      </div>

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
        @click="openRegister()"
      >
        <Icon name="plus" />{{ translate('addRisk') }}
      </AppButton>
    </div>

    <Hint hint-key="wz">
      {{ isIndonesian
        ? 'Isi berurutan seperti kolom daftar risiko. Skor, warna, dan nilai bersih muncul otomatis setelah P dan I.'
        : 'Fill in order, like the register columns. Score, colour and net value appear automatically after P and I.' }}
    </Hint>

    <div
      v-if="!canEdit"
      class="alert w"
    >
      <Icon name="lock" /> {{ translate('roView', { u: currentUser().n, r: roleName(currentUser().r) }) }}
    </div>

    <div class="wz">
      <div class="steps">
        <button
          v-for="(step, stepIndex) in STEPS"
          :key="stepIndex"
          :class="{ on: stepIndex === viewState.step, done: stepIndex < viewState.step }"
          @click="goToStep(stepIndex)"
        >
          <span class="no">{{ stepIndex < viewState.step ? '✓' : stepIndex + 1 }}</span>
          <span>{{ stepName(stepIndex) }}<small>{{ translate(step[1]) }}</small></span>
        </button>
      </div>

      <div>
        <RiskForm :steps="[viewState.step]" />

        <div class="foot">
          <span class="dim sm">{{ translate('autosaved') }}</span>

          <AppButton
            v-if="viewState.step"
            @click="goToStep(viewState.step - 1)"
          >
            ← {{ stepName(viewState.step - 1) }}
          </AppButton>

          <AppButton
            v-if="viewState.step < LAST_STEP"
            variant="primary"
            @click="goToStep(viewState.step + 1)"
          >
            {{ stepName(viewState.step + 1) }} →
          </AppButton>

          <AppButton
            v-else
            variant="primary"
            :disabled="!canSubmit"
            :title="canEdit ? undefined : translate('noPerm')"
            @click="submitRisk"
          >
            {{ translate('submit') }}
          </AppButton>
        </div>
      </div>

      <ResultPanel :risk="risk" />
    </div>
  </template>
</template>
