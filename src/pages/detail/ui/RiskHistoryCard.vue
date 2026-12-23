<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate } from '@/entities/risk'

const props = defineProps<{ riskCode: string }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const history = computed(() => registerState.value.audit
  .filter((entry: any) => String(entry.d || '').includes(props.riskCode))
  .slice(0, 12))
</script>

<template>
  <div class="card">
    <h2>{{ translate('hist') }}</h2>
    <table v-if="history.length">
      <tbody>
        <tr
          v-for="(entry, entryIndex) in history"
          :key="entryIndex"
        >
          <td class="nw sm">{{ entry.t }}</td>
          <td>{{ entry.u }}</td>
          <td>{{ entry.a }}</td>
        </tr>
      </tbody>
    </table>
    <p
      v-else
      class="mut sm"
    >
      —
    </p>
  </div>
</template>
