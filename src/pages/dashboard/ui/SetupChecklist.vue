<script setup lang="ts">
/** Setup checklist: which configuration and process steps are done. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, treatmentTerm } from '@/entities/risk'

const props = defineProps<{ aboveAppetiteRisks: any[] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const checklist = computed<{ isDone: boolean; page: string; label: string }[]>(() => {
  const risks = registerState.value.risks

  return [
    { isDone: registerState.value.org.length > 3, page: 'org', label: translate('org') },
    { isDone: true, page: 'criteria', label: translate('criteria') },
    { isDone: registerState.value.revenue > 0, page: 'btr', label: translate('btr') },
    { isDone: risks.length > 0, page: 'register', label: translate('register') },
    {
      isDone: props.aboveAppetiteRisks.every((risk) => risk.acts.length),
      page: 'treatment',
      label: treatmentTerm() + ' — ' + translate('toprisk'),
    },
    {
      isDone: risks.every((risk: any) => risk.st === 'Approved'),
      page: 'approval',
      label: translate('approval'),
    },
  ]
})
</script>

<template>
  <div class="card">
    <h2>{{ translate('setup') }}</h2>
    <div class="chk">
      <ul>
        <li
          v-for="step in checklist"
          :key="step.page"
        >
          <span
            class="badge"
            :class="step.isDone ? 'text-ok' : 'text-dim'"
          >{{ step.isDone ? translate('done') : translate('todo') }}</span>
          <span class="flex-1">{{ step.label }}</span>
          <RouterLink
            :to="'/' + step.page"
            class="sm"
          >
            {{ translate('goto') }}
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>
