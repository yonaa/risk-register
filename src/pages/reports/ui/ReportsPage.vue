<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, MONTHS, copyToClipboard, toTsv } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import { REPORT_TITLES, buildReport } from '../model/reports.model'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')

const report = computed(() => buildReport(viewState.value.reportTab))

const reportTitle = (titles: string[]) => (isIndonesian.value ? titles[1] : titles[0])

const periodName = computed(() => (MONTHS as any)[registerState.value.lang][registerState.value.period])

const copyReport = () => copyToClipboard(toTsv(report.value.headers, report.value.rows))
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('reports') }}</h1>
      <p class="sub">{{ translate('repSub') }}</p>
    </div>

    <AppButton @click="copyReport">
      <Icon name="copy" />{{ translate('copyXl') }}
    </AppButton>
  </div>

  <div class="tabs">
    <button
      v-for="(titles, reportIndex) in REPORT_TITLES"
      :key="reportIndex"
      :class="{ on: viewState.reportTab === reportIndex }"
      @click="viewState.reportTab = reportIndex"
    >
      {{ reportTitle(titles) }}
    </button>
  </div>

  <div class="card scroll">
    <h2>{{ reportTitle(REPORT_TITLES[viewState.reportTab]) }} · {{ localize(registerState.org[0].n) }} · {{ periodName }} 2026</h2>

    <table>
      <thead>
        <tr>
          <th
            v-for="(header, headerIndex) in report.headers"
            :key="headerIndex"
          >
            {{ header }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(row, rowIndex) in report.rows"
          :key="rowIndex"
        >
          <td class="whitespace-pre-line"
            v-for="(cell, cellIndex) in row"
            :key="cellIndex"
          >
            {{ cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
