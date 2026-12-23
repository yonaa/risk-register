<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, openRisk, ScoreBadge, StatusBadge } from '@/entities/risk'
import { isAboveAppetite } from '../model/holding-stats'

const props = defineProps<{ rows: any[] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const topRows = computed(() => [...props.rows]
  .sort((first: any, second: any) => second.si - first.si || second.n - first.n)
  .slice(0, 10))
</script>

<template>
  <div class="card scroll">
    <h2>{{ registerState.lang === 'id' ? '10 risiko teratas grup' : 'Top 10 group risks' }}</h2>
    <table>
      <thead>
        <tr>
          <th>{{ translate('code') }}</th>
          <th>{{ translate('event') }}</th>
          <th>{{ translate('inh') }}</th>
          <th>{{ translate('res') }}</th>
          <th>{{ translate('status') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in topRows"
          :key="row.e + row.code"
        >
          <td class="nw">
            <a
              v-if="row.live"
              href="#"
              class="code"
              @click.prevent="openRisk(row.code)"
            >{{ row.code }}</a>
            <span
              v-else
              class="code"
            >{{ row.code }}</span>
            <div class="sm dim">{{ row.e }}</div>
          </td>
          <td>
            {{ row.ev }}
            <div class="sm dim">{{ row.u }}</div>
          </td>
          <td class="nw">
            <ScoreBadge :score="row.si" /> <span
              v-if="isAboveAppetite(row)"
              class="sm text-err"
            >{{ registerState.lang === 'id' ? '> selera' : '> appetite' }}</span>
          </td>
          <td><ScoreBadge :score="row.sr" /></td>
          <td><StatusBadge :status="row.st" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
