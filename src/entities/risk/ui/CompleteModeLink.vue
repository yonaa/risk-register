<script setup lang="ts">
/** "… (Complete mode) →" link on Simple screens: switches the interface to Complete. */
import { pickLanguage } from '../model/localization'
import { setInterfaceMode } from '../model/interface-mode'

defineProps<{ label?: string }>()
</script>

<template>
  <a
    href="javascript:void 0"
    class="sm"
    @click="setInterfaceMode('complete')"
  >{{ label || pickLanguage('Show everything (Complete mode)|Tampilkan detail lengkap (mode Lengkap)') }} →</a>
</template>
