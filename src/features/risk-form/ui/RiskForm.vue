<script setup lang="ts">
/**
 * Step bodies of the risk form, shared by the 8-step Assess wizard (one step at a time)
 * and the Excel-layout popup (several steps per section). Edits the current risk (viewState.editCode).
 * `inExcelForm` hides the step numbers; owner fields then live in their own popup section.
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, hasPermission } from '@/entities/risk'
import IdentifySection from './sections/IdentifySection.vue'
import EventCauseSection from './sections/EventCauseSection.vue'
import CategoryKriSection from './sections/CategoryKriSection.vue'
import ControlSection from './sections/ControlSection.vue'
import ProbabilityImpactSection from './sections/ProbabilityImpactSection.vue'
import EvaluationSection from './sections/EvaluationSection.vue'
import TreatmentSection from './sections/TreatmentSection.vue'
import ResidualSection from './sections/ResidualSection.vue'

const props = defineProps<{ steps: number[]; inExcelForm?: boolean }>()

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const isStepShown = (stepIndex: number) => props.steps.includes(stepIndex)
const canEdit = computed(() => hasPermission('risk', viewState.value.editCode))
</script>

<template>
  <!-- every control is a risk edit: one fieldset gates them all -->
  <fieldset
    :disabled="!canEdit"
    :title="canEdit ? undefined : translate('noPerm')"
    class="contents"
  >
    <IdentifySection
      v-if="isStepShown(0)"
      :in-excel-form="inExcelForm"
    />
    <EventCauseSection
      v-if="isStepShown(1)"
      :in-excel-form="inExcelForm"
    />
    <CategoryKriSection
      v-if="isStepShown(2)"
      :in-excel-form="inExcelForm"
    />
    <ControlSection
      v-if="isStepShown(3)"
      :in-excel-form="inExcelForm"
    />
    <ProbabilityImpactSection v-if="isStepShown(4)" />
    <EvaluationSection
      v-if="isStepShown(5)"
      :in-excel-form="inExcelForm"
    />
    <TreatmentSection
      v-if="isStepShown(6)"
      :in-excel-form="inExcelForm"
    />
    <ResidualSection
      v-if="isStepShown(7)"
      :in-excel-form="inExcelForm"
    />
  </fieldset>
</template>
