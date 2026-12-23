<script setup lang="ts">
/** Heading of one item in a repeatable form list ("Cause 2", "Control 1") with Remove when more than one item exists. */
import { translate } from '@/entities/risk'
import { AppButton } from '@/shared/ui'

defineProps<{ removable: boolean }>()
defineEmits<{ remove: [] }>()
</script>

<template>
  <div class="li-h">
    <b><slot /></b>
    <AppButton
      v-if="removable"
      size="small"
      variant="danger"
      @click="$emit('remove')"
    >
      {{ translate('remove') }}
    </AppButton>
  </div>
</template>
