<script setup lang="ts">
/** Five level buttons (1-5) with a plain-language word and a sub line; levels below `minimum` are disabled. */
import { pickLanguage } from '@/entities/risk'

defineProps<{
  words: string[]
  selected: number
  subtitle: (levelIndex: number) => string
  minimum?: number
}>()

defineEmits<{ select: [level: number] }>()
</script>

<template>
  <div class="lv">
    <button
      v-for="(word, levelIndex) in words"
      :key="levelIndex"
      type="button"
      :class="{ on: selected === levelIndex + 1 }"
      :disabled="!!minimum && levelIndex + 1 < minimum"
      @click="$emit('select', levelIndex + 1)"
    >
      <b>{{ pickLanguage(word) }}</b><br>
      <span class="dim">{{ subtitle(levelIndex) }}</span>
    </button>
  </div>
</template>
