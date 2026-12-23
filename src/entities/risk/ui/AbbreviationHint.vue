<script setup lang="ts">
/** Abbreviation with its meaning on hover (RA, RT, BTR, KRI…). `meaning` is "English|Indonesia". */
import { pickLanguage } from '../model/localization'

defineProps<{ text: string; meaning: string }>()
</script>

<template>
  <abbr
    class="ab"
    :title="pickLanguage(meaning)"
  >{{ text }}</abbr>
</template>
