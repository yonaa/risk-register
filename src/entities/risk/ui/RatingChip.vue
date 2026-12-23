<script setup lang="ts">
/** KRI rating band chip: L, LTM, M, MTH, H (band index 0-4); null = no value. */
import { RATING_BANDS, RATING_BAND_COLORS } from '../model/kri'

defineProps<{ bandIndex: number | null | undefined }>()
</script>

<template>
  <span v-if="bandIndex == null" class="dim">—</span>
  <span v-else class="badge" :style="{ color: RATING_BAND_COLORS[bandIndex] }">{{ RATING_BANDS[bandIndex] }}</span>
</template>
