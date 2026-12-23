<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { translate, filteredRisks } from '@/entities/risk'
import { buildKriCards } from '../model/kri-card'
import KriTrendTable from './KriTrendTable.vue'
import KriCard from './KriCard.vue'

const KriEscalationDialog = defineAsyncComponent(() => import('./KriEscalationDialog.vue'))

const visibleRisks = computed(() => filteredRisks())
const cards = computed(() => buildKriCards(visibleRisks.value))

const escalatingRiskCode = ref<string | null>(null)
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('kri') }}</h1>
      <p class="sub">{{ translate('kriSub') }}</p>
    </div>
  </div>
  <KriTrendTable :risks="visibleRisks" />
  <div class="grid g3">
    <KriCard
      v-for="card in cards"
      :key="card.risk.code"
      :card="card"
      @escalate="escalatingRiskCode = $event"
    />
  </div>
  <KriEscalationDialog
    v-if="escalatingRiskCode"
    :risk-code="escalatingRiskCode"
    @close="escalatingRiskCode = null"
  />
</template>
