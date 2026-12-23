<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, formatRupiahShort } from '@/entities/risk'
import { averageProgress, formatPercent, isAboveAppetite, sumField } from '../model/holding-stats'

const props = defineProps<{
  entities: { id: string; name: string; btr: number }[]
  allRows: any[]
}>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const entityRows = (entityId: string) => props.allRows.filter((row: any) => row.e === entityId)

const approvedCount = (rows: any[]) => rows.filter((row: any) => row.st === 'Approved').length
</script>

<template>
  <div class="card scroll mb-[14px]">
    <h2>{{ registerState.lang === 'id' ? 'Per unit kerja' : 'By unit' }}</h2>
    <table>
      <thead>
        <tr>
          <th>{{ registerState.lang === 'id' ? 'Unit kerja' : 'Unit' }}</th>
          <th class="r">{{ translate('total') }}</th>
          <th class="r">{{ translate('overApp') }}</th>
          <th class="r">{{ translate('netInh') }}</th>
          <th class="r">{{ translate('netRes') }}</th>
          <th class="r">Residual / BTR</th>
          <th class="r">{{ translate('trProg') }}</th>
          <th class="r">{{ translate('Approved') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="entity in entities"
          :key="entity.id"
        >
          <td>
            <b>{{ entity.name }}</b>
          </td>
          <td class="r">{{ entityRows(entity.id).length }}</td>
          <td
            class="r"
            :class="{ 'text-err': entityRows(entity.id).some(isAboveAppetite) }"
          >
            {{ entityRows(entity.id).filter(isAboveAppetite).length }}
          </td>
          <td class="r nw">{{ formatRupiahShort(sumField(entityRows(entity.id), 'n')) }}</td>
          <td class="r nw">{{ formatRupiahShort(sumField(entityRows(entity.id), 'nr')) }}</td>
          <td class="r">{{ formatPercent(sumField(entityRows(entity.id), 'nr'), entity.btr) }}</td>
          <td class="r">{{ averageProgress(entityRows(entity.id)) }}%</td>
          <td class="r">{{ formatPercent(approvedCount(entityRows(entity.id)), entityRows(entity.id).length) }}</td>
        </tr>
      </tbody>
    </table>
    <p class="sm dim mt-[8px]">
      {{ registerState.lang === 'id'
        ? 'Residual / BTR = nilai bersih residual unit dibanding BTR perusahaan (' + registerState.btrPct + '% pendapatan usaha).'
        : 'Residual / BTR = the unit\'s net residual value against the company BTR (' + registerState.btrPct + '% of operating revenue).' }}
    </p>
  </div>
</template>
