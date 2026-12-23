<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  toleranceLimit,
  formatRupiahFull,
  rupiahLevel,
  rupiahRangeText,
  hasPermission,
  logAudit,
  visibleRisks,
  pickLanguage,
  treatmentCost,
  AbbreviationHint,
} from '@/entities/risk'
import BtrRiskWorksheet from './BtrRiskWorksheet.vue'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))

function setBudgetField(field: 'revenue' | 'btrPct' | 'fx', event: Event) {
  const input = event.target as HTMLInputElement
  const nextValue = +input.value

  if (nextValue > 0) {
    registerState.value[field] = nextValue
    logAudit('BTR', field + ' = ' + nextValue)
  } else {
    input.value = String(registerState.value[field])
  }
}

const ratioToLimit = (amount: number) => (amount / toleranceLimit()).toFixed(2)

function impactRangeText(impactIndex: number) {
  if (impactIndex === 1) {
    return '≤ 0.2'
  }

  if (impactIndex === 5) {
    return '> 0.8'
  }

  return ((impactIndex - 1) * 0.2).toFixed(1) + ' – ' + (impactIndex * 0.2).toFixed(1)
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('btr') }}</h1>
      <p class="sub">{{ translate('btrSub') }}</p>
    </div>
  </div>

  <div class="grid g2">
    <div class="card">
      <div class="row">
        <label class="f">
          <span>{{ translate('revenue') }}</span>
          <input
            type="number"
            :value="registerState.revenue"
            step="1000000000"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setBudgetField('revenue', $event)"
          >
        </label>
        <label class="f">
          <span>{{ translate('btrPct') }}</span>
          <input
            type="number"
            :value="registerState.btrPct"
            step="0.5"
            min="0.5"
            max="50"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setBudgetField('btrPct', $event)"
          >
        </label>
      </div>
      <label class="f">
        <span>{{ pickLanguage('Exchange rate USD → IDR (used for every USD amount)|Kurs USD → IDR (dipakai untuk semua nilai USD)') }}</span>
        <input
          type="number"
          :value="registerState.fx"
          step="50"
          min="1"
          :disabled="!canConfigure"
          :title="noPermissionTitle"
          @change="setBudgetField('fx', $event)"
        >
      </label>
      <p class="mut sm">{{ translate('btrV') }}</p>
      <div class="big text-[var(--pink)]">{{ formatRupiahFull(toleranceLimit()) }}</div>
      <div class="sm dim">{{ formatRupiahFull(registerState.revenue) }} × {{ registerState.btrPct }}%</div>
    </div>

    <div class="card">
      <h2>{{ translate('impact') }} · Rp</h2>
      <table>
        <thead>
          <tr>
            <th>Index</th>
            <th>BTR</th>
            <th>Rp</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="impactIndex in 5" :key="impactIndex">
            <td>{{ impactIndex }}</td>
            <td>{{ impactRangeText(impactIndex) }} BTR</td>
            <td>{{ rupiahRangeText(impactIndex) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="card scroll mt-[14px]">
    <h2>{{ translate('worksheet') }}</h2>
    <table class="stack">
      <thead>
        <tr>
          <th>{{ translate('code') }}</th>
          <th class="r">{{ translate('finImp') }} {{ translate('inh').toLowerCase() }}</th>
          <th>
            <AbbreviationHint
              text="I"
              meaning="Impact index (1–5)|Indeks dampak (1–5)"
            />
          </th>
          <th class="r">{{ translate('cost') }}</th>
          <th class="r">{{ translate('finImp') }} {{ translate('res').toLowerCase() }}</th>
          <th>I</th>
          <th class="r">{{ registerState.lang === 'id' ? 'Manfaat bersih' : 'Net benefit' }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="risk in visibleRisks()" :key="risk.code">
          <td class="code">{{ risk.code }}</td>
          <td class="r">{{ formatRupiahFull(risk.rp) }}</td>
          <td>{{ rupiahLevel(risk.rp) }} <span class="sm dim">({{ ratioToLimit(risk.rp) }})</span></td>
          <td class="r">{{ formatRupiahFull(treatmentCost(risk)) }}</td>
          <td class="r">{{ formatRupiahFull(risk.rrp) }}</td>
          <td>{{ rupiahLevel(risk.rrp) }} <span class="sm dim">({{ ratioToLimit(risk.rrp) }})</span></td>
          <td class="r">{{ formatRupiahFull(risk.rp - risk.rrp - treatmentCost(risk)) }}</td>
        </tr>
      </tbody>
    </table>
    <p class="sm dim">
      {{ pickLanguage('Every figure is computed from the risk form: changing revenue, BTR % or the rate re-derives all impact indices.|Semua angka dihitung dari form risiko: mengubah pendapatan, % BTR atau kurs menghitung ulang semua indeks dampak.') }}
    </p>
  </div>

  <BtrRiskWorksheet
    v-for="risk in visibleRisks()"
    :key="risk.code"
    :risk="risk"
  />
</template>
