<script setup lang="ts">
/** Per-risk BTR worksheet (folded): inherent and residual impact items with ÷ BTR → index, and treatment costs. */
import { computed } from 'vue'
import { translate, localize, pickLanguage, toleranceLimit, rupiahLevel, formatRupiahFull, impactItemRupiah, treatmentCost, netExposure, residualNetExposure, localeCode } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

const itemRow = (item: any) => [
  localize(item.d),
  (item.cu === 'USD' ? 'USD ' + (+item.a).toLocaleString(localeCode()) + ' → ' : '') + formatRupiahFull(impactItemRupiah(item)),
]

const columns = computed(() => [
  { title: translate('finImp') + ' ' + translate('inh').toLowerCase(), rows: props.risk.fi.map(itemRow), total: props.risk.rp, showIndex: true },
  { title: translate('finImp') + ' ' + translate('res').toLowerCase(), rows: props.risk.rfi.map(itemRow), total: props.risk.rrp, showIndex: true },
  { title: translate('cost'), rows: props.risk.acts.map((action: any) => [localize(action.n), formatRupiahFull(+action.c || 0)]), total: treatmentCost(props.risk), showIndex: false },
])
</script>

<template>
  <details class="card mt-[10px]">
    <summary class="cursor-pointer">
      <span class="code">{{ risk.code }}</span> {{ localize(risk.ev) }}
      <span class="sm dim">· I {{ rupiahLevel(risk.rp) }} → {{ rupiahLevel(risk.rrp) }}</span>
    </summary>
    <div class="grid g3 mt-[10px]">
      <div
        v-for="column in columns"
        :key="column.title"
      >
        <h3 class="mt-0 mx-0 mb-[6px]">{{ column.title }}</h3>
        <table>
          <tbody>
            <tr
              v-for="([description, amount], rowIndex) in column.rows"
              :key="rowIndex"
            >
              <td>{{ rowIndex + 1 }}. {{ description || '—' }}</td>
              <td class="r nw">{{ amount }}</td>
            </tr>
            <tr>
              <th class="text-left">Total</th>
              <th class="r nw">{{ formatRupiahFull(column.total) }}</th>
            </tr>
            <tr v-if="column.showIndex">
              <td class="mut">÷ BTR</td>
              <td class="r">{{ (column.total / toleranceLimit()).toFixed(2) }} → {{ pickLanguage('index|indeks') }} <b>{{ rupiahLevel(column.total) }}</b></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p class="sm mut mt-[8px] mx-0 mb-0">
      {{ pickLanguage('Net value|Nilai bersih') }}: {{ formatRupiahFull(netExposure(risk)) }} ({{ risk.pp }}%) → {{ formatRupiahFull(residualNetExposure(risk)) }} ({{ risk.rpp }}%)
    </p>
  </details>
</template>
