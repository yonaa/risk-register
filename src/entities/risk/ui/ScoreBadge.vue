<script setup lang="ts">
/** Score square (P x I) tinted by level. */
import { computed } from 'vue'
import { riskLevel } from '../model/scoring'

const props = defineProps<{ score: number }>()

const level = computed(() => riskLevel(props.score))
</script>

<template>
  <span class="sc" :style="{ '--c': level.c }">{{ score }}</span>
</template>
