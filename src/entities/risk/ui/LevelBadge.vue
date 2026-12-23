<script setup lang="ts">
/** Risk level pill for a score (colour + name from the active standard's bands). */
import { computed } from 'vue'
import { riskLevel } from '../model/scoring'

const props = defineProps<{ score: number }>()

const level = computed(() => riskLevel(props.score))
</script>

<template>
  <span class="badge" :style="{ color: level.t, '--c': level.c }">{{ level.n }}</span>
</template>
