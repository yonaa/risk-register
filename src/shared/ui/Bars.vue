<script setup lang="ts">
/** Horizontal stacked bars. rows: [{ n: label, seg: [{ v: value, c: colour, t?: title }], lab?: right label }]. */
defineProps<{ rows: { n: string; seg: { v: number; c: string; t?: string }[]; lab?: string | number }[]; max: number }>()

const segmentTotal = (segments: { v: number }[]) => segments.reduce((sum, segment) => sum + segment.v, 0)
</script>

<template>
  <div class="bars">
    <div v-for="(row, rowIndex) in rows" :key="rowIndex" class="b">
      <span>{{ row.n }}</span>
      <div class="t">
        <i
          v-for="(segment, segmentIndex) in row.seg"
          :key="segmentIndex"
          :style="{ width: (segment.v / max) * 100 + '%', background: segment.c }"
          :title="segment.t || ''"
        ></i>
      </div>
      <span class="r">{{ row.lab ?? segmentTotal(row.seg) }}</span>
    </div>
  </div>
</template>
