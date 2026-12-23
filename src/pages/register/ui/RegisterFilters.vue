<script setup lang="ts">
/** Register filters: unit, category, level and approval status. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, LEVEL_BANDS, unitName } from '@/entities/risk'

defineProps<{
  unitIds: string[]
  visibleCount: number
}>()

const APPROVAL_STATUSES = ['Draft', 'Submitted', 'Reviewed', 'Approved', 'Returned']

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const levelBands = computed(() => LEVEL_BANDS[registerState.value.std])
</script>

<template>
  <div class="row mb-[14px]">
    <label class="f m-0">
      <span>{{ translate('unit') }}</span>
      <select v-model="viewState.filters.u">
        <option value="">{{ translate('all') }}</option>
        <option
          v-for="unitId in unitIds"
          :key="unitId"
          :value="unitId"
        >
          {{ unitName(unitId) }}
        </option>
      </select>
    </label>

    <label class="f m-0">
      <span>{{ translate('cat') }}</span>
      <select v-model="viewState.filters.c">
        <option value="">{{ translate('all') }}</option>
        <option
          v-for="category in registerState.cats"
          :key="category.id"
          :value="category.id"
        >
          {{ localize(category.n) }}
        </option>
      </select>
    </label>

    <label class="f m-0">
      <span>{{ translate('level') }}</span>
      <select v-model="viewState.filters.l">
        <option value="">{{ translate('all') }}</option>
        <option
          v-for="(band, levelIndex) in levelBands"
          :key="levelIndex"
          :value="String(levelIndex)"
        >
          {{ registerState.lang === 'id' ? band[3] : band[2] }}
        </option>
      </select>
    </label>

    <label class="f m-0">
      <span>{{ translate('appr') }}</span>
      <select v-model="viewState.filters.s">
        <option value="">{{ translate('all') }}</option>
        <option
          v-for="status in APPROVAL_STATUSES"
          :key="status"
          :value="status"
        >
          {{ translate(status) }}
        </option>
      </select>
    </label>

    <span class="mut sm flex-initial">{{ visibleCount }} {{ translate('grouped') }}</span>
  </div>
</template>
