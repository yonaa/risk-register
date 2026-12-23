<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, PROBABILITY_RANGES, hasPermission } from '@/entities/risk'
import { Icon } from '@/shared/ui'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')
const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))

function setCriterionField(levelIndex: number, field: string, event: Event) {
  registerState.value.pc[levelIndex][field] = (event.target as HTMLInputElement).value
}

/** Locked % range of a probability level. */
function rangeText(levelIndex: number) {
  if (!levelIndex) {
    return '≤ 10%'
  }

  if (levelIndex === 4) {
    return '> 80%'
  }

  return PROBABILITY_RANGES[levelIndex - 1][1] + ' < p ≤ ' + PROBABILITY_RANGES[levelIndex][1] + '%'
}
</script>

<template>
  <table class="stack">
    <thead>
      <tr>
        <th>Index</th>
        <th>{{ translate('prob') }}</th>
        <th>{{ isIndonesian ? 'Deskripsi' : 'Description' }}</th>
        <th>%</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="(criterion, levelIndex) in registerState.pc"
        :key="levelIndex"
      >
        <td>{{ levelIndex + 1 }}</td>

        <td>
          <input
            :value="localize(criterion.n)"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setCriterionField(levelIndex, 'n', $event)"
          >
        </td>

        <td>
          <input
            class="w-full"
            :value="localize(criterion.d)"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setCriterionField(levelIndex, 'd', $event)"
          >
        </td>

        <td class="nw">
          {{ rangeText(levelIndex) }} <Icon name="lock" />
        </td>
      </tr>
    </tbody>
  </table>

  <p class="sm dim">
    {{ isIndonesian
      ? 'Rentang % dikunci; wizard menolak nilai di luar rentang level.'
      : '% ranges are locked; the wizard rejects values outside the level range.' }}
  </p>
</template>
