<script setup lang="ts">
/**
 * Simple mode risk popup: the same risk form in 4 short steps (viewState.excelForm.st),
 * each with the full Excel fields under "Advanced detail", and the live result on the right.
 * Same data, checks and submit rules as the Excel-layout popup.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, StatusBadge, LevelBadge, ScoreBadge, translate, pickLanguage, hasPermission, currentUser, roleName, currentRisk, inherentScore, residualScore, setInterfaceMode } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import { closeExcelForm, discardExcelForm, saveExcelForm } from '../model/xlform'
import { SIMPLE_STEPS, goToSimpleStep } from '../model/simple-wizard'
import DiscardBar from './DiscardBar.vue'
import FormErrors from './FormErrors.vue'
import FormMatrix from './FormMatrix.vue'
import SimpleStepRisk from './simple/SimpleStepRisk.vue'
import SimpleStepLikelihood from './simple/SimpleStepLikelihood.vue'
import SimpleStepOwner from './simple/SimpleStepOwner.vue'
import SimpleStepSummary from './simple/SimpleStepSummary.vue'

const STEP_COMPONENTS = [SimpleStepRisk, SimpleStepLikelihood, SimpleStepOwner, SimpleStepSummary]
const LAST_STEP = SIMPLE_STEPS.length - 1

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const form = computed(() => viewState.value.excelForm!)
const risk = computed(() => currentRisk())
const step = computed(() => form.value.st || 0)
const canEdit = computed(() => !!risk.value && hasPermission('risk', risk.value.code))
const canSubmit = computed(() => risk.value && (risk.value.st === 'Draft' || risk.value.st === 'Returned'))

const scrollBody = ref<HTMLElement>()

function showStep(stepIndex: number) {
  goToSimpleStep(stepIndex)
  nextTick(() => scrollBody.value?.scrollTo(0, 0))
}

function handleKeydown(event: KeyboardEvent) {
  const currentForm = viewState.value.excelForm

  if (event.key !== 'Escape' || !currentForm) {
    return
  }

  event.preventDefault()

  if (currentForm.ask) {
    currentForm.ask = 0
  } else {
    closeExcelForm()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  nextTick(() => scrollBody.value?.focus())
})

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div class="scrim"></div>

    <div
      v-if="risk"
      class="modal xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="xlH"
    >
      <div class="xlh">
        <div class="flex items-center gap-[10px]">
          <h2
            id="xlH"
            class="m-0 flex-1"
          >
            {{ form.nw ? translate('addRisk') : pickLanguage('Edit risk|Ubah risiko') }} · {{ risk.code }}
            <StatusBadge :status="risk.st" />
          </h2>
          <AppButton
            size="small"
            :aria-label="translate('close')"
            @click="closeExcelForm()"
          >
            <Icon name="x" />
          </AppButton>
        </div>

        <nav
          class="sstep"
          :aria-label="pickLanguage('Steps|Langkah')"
        >
          <a
            v-for="(stepTitle, stepIndex) in SIMPLE_STEPS"
            :key="stepIndex"
            href="javascript:void 0"
            :class="{ on: stepIndex === step }"
            :aria-current="stepIndex === step ? 'step' : undefined"
            @click="showStep(stepIndex)"
          >{{ stepIndex + 1 }}. {{ pickLanguage(stepTitle) }}</a>
        </nav>

        <DiscardBar
          v-if="form.ask"
          class="mt-[8px] mx-0 mb-0"
          :message="pickLanguage('Discard this new risk? Everything in the form is removed.|Buang risiko baru ini? Semua isian di form dihapus.')"
          @keep="form.ask = 0"
          @discard="discardExcelForm()"
        />
        <FormErrors
          v-if="form.err"
          class="mt-[8px] mx-0 mb-0"
          :errors="form.err"
        />
        <div
          v-if="!canEdit"
          class="alert w mt-[8px] mx-0 mb-0"
        >
          <Icon name="lock" /> {{ translate('roView', { u: currentUser().n, r: roleName(currentUser().r) }) }}
        </div>
      </div>

      <div class="xlg">
        <div
          ref="scrollBody"
          class="xlb"
          tabindex="-1"
        >
          <div class="card">
            <h2>{{ step + 1 }} · {{ pickLanguage(SIMPLE_STEPS[step]) }}</h2>
            <fieldset
              :disabled="!canEdit"
              class="contents"
            >
              <component
                :is="STEP_COMPONENTS[step]"
                :risk="risk"
              />
            </fieldset>
          </div>
        </div>

        <div class="xlr">
          <div class="card">
            <h2>{{ pickLanguage('Live result|Hasil langsung') }}</h2>
            <div class="flex gap-[10px] items-center mb-[10px]">
              <ScoreBadge :score="inherentScore(risk)" />
              <LevelBadge :score="inherentScore(risk)" />
              <span class="dim">→</span>
              <ScoreBadge :score="residualScore(risk)" />
              <LevelBadge :score="residualScore(risk)" />
            </div>
            <FormMatrix :risk="risk" />
          </div>
        </div>
      </div>

      <div class="foot xlf">
        <span class="mr-auto">
          <a
            href="javascript:void 0"
            class="sm"
            @click="setInterfaceMode('complete')"
          >{{ pickLanguage('Full form (Complete mode)|Form lengkap (mode Lengkap)') }} →</a>
        </span>

        <AppButton @click="closeExcelForm()">
          {{ form.nw ? translate('cancel') : translate('close') }}
        </AppButton>
        <AppButton
          v-if="step"
          @click="showStep(step - 1)"
        >
          ← {{ pickLanguage('Back|Kembali') }}
        </AppButton>
        <AppButton
          v-if="step < LAST_STEP"
          variant="primary"
          @click="showStep(step + 1)"
        >
          {{ pickLanguage('Next|Lanjut') }} →
        </AppButton>
        <template v-else-if="canEdit">
          <AppButton @click="saveExcelForm(false)">
            <Icon name="save" />{{ translate('regSave') }}
          </AppButton>
          <AppButton
            v-if="canSubmit"
            variant="primary"
            @click="saveExcelForm(true)"
          >
            {{ translate('submit') }}
          </AppButton>
        </template>
      </div>
    </div>
  </Teleport>
</template>
