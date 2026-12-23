<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate } from '@/entities/risk'
import ProbabilityCriteriaTab from './ProbabilityCriteriaTab.vue'
import InputLayoutSwitch from './InputLayoutSwitch.vue'

const ImpactCriteriaTab = defineAsyncComponent(() => import('./ImpactCriteriaTab.vue'))
const MatrixTab = defineAsyncComponent(() => import('./MatrixTab.vue'))
const CategoriesTab = defineAsyncComponent(() => import('./CategoriesTab.vue'))

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const tabTitles = computed(() => [translate('probCrit'), translate('impCrit'), translate('matrix'), translate('cats')])
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('criteria') }}</h1>
      <p class="sub">{{ translate('critSub') }}</p>
    </div>
  </div>

  <div class="tabs">
    <button
      v-for="(tabTitle, tabIndex) in tabTitles"
      :key="tabIndex"
      :class="{ on: viewState.tab === tabIndex }"
      @click="viewState.tab = tabIndex"
    >
      {{ tabTitle }}
    </button>
  </div>

  <div class="card">
    <ProbabilityCriteriaTab v-if="viewState.tab === 0" />
    <ImpactCriteriaTab v-else-if="viewState.tab === 1" />
    <MatrixTab v-else-if="viewState.tab === 2" />
    <CategoriesTab v-else-if="viewState.tab === 3" />
  </div>

  <InputLayoutSwitch />
</template>
