<script setup lang="ts">
/** Simple mode: one of 4 short steps, each with the full fields under "Advanced detail". */
import { pickLanguage, hasPermission } from '@/entities/risk'
import { SIMPLE_STEPS } from '../model/simple-wizard'
import SimpleStepRisk from './simple/SimpleStepRisk.vue'
import SimpleStepLikelihood from './simple/SimpleStepLikelihood.vue'
import SimpleStepOwner from './simple/SimpleStepOwner.vue'
import SimpleStepSummary from './simple/SimpleStepSummary.vue'

defineProps<{ risk: any; step: number }>()

const STEP_COMPONENTS = [SimpleStepRisk, SimpleStepLikelihood, SimpleStepOwner, SimpleStepSummary]
</script>

<template>
  <div class="card">
    <h2>{{ step + 1 }} · {{ pickLanguage(SIMPLE_STEPS[step]) }}</h2>
    <fieldset
      :disabled="!hasPermission('risk', risk.code)"
      class="contents"
    >
      <component
        :is="STEP_COMPONENTS[step]"
        :risk="risk"
      />
    </fieldset>
  </div>
</template>
