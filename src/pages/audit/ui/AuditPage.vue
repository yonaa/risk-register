<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localeCode } from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const auditRows = computed(() => {
  const localEntries = registerState.value.audit.map((entry: any) => ({ ...entry, sh: 0 }))

  const sharedEntries = viewState.value.sharedAudit.map((entry: any) => ({
    ...entry,
    sh: 1,
    t: new Date(entry.at).toLocaleString(localeCode()),
  }))

  return [...localEntries, ...sharedEntries].sort(
    (firstEntry, secondEntry) => (secondEntry.at || 0) - (firstEntry.at || 0),
  )
})
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('audit') }}</h1>
      <p class="sub">{{ translate('auditSub') }}</p>
    </div>
  </div>

  <div class="card scroll">
    <table class="stack">
      <thead>
        <tr>
          <th>{{ translate('when') }}</th>
          <th>{{ translate('who') }}</th>
          <th>{{ translate('what') }}</th>
          <th>Detail</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(entry, entryIndex) in auditRows" :key="entryIndex">
          <td class="nw sm">{{ entry.t }}</td>
          <td>{{ entry.u }}</td>
          <td>
            <template v-if="entry.sh">
              <span class="pill">{{ translate('shared') }}</span>{{ ' ' }}
            </template>
            {{ entry.a }}
          </td>
          <td class="mut">{{ entry.d }}</td>
        </tr>
        <tr v-if="!auditRows.length">
          <td colspan="4" class="mut">—</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
