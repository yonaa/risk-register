<script setup lang="ts">
/** In-dialog "Discard?" bar; focuses "Keep editing" when it appears. */
import { onMounted, ref } from 'vue'
import { translate } from '@/entities/risk'
import { AppButton } from '@/shared/ui'

defineProps<{ message: string }>()

const emit = defineEmits<{
  keep: []
  discard: []
}>()

const keepButton = ref<InstanceType<typeof AppButton>>()

onMounted(() => {
  keepButton.value?.$el?.focus()
})
</script>

<template>
  <div
    class="alert w flex gap-[10px] items-center"
    role="alert"
  >
    <span class="flex-1">{{ message }}</span>

    <AppButton
      ref="keepButton"
      size="small"
      @click="emit('keep')"
    >
      {{ translate('regKeep') }}
    </AppButton>

    <AppButton
      variant="danger"
      size="small"
      @click="emit('discard')"
    >
      {{ translate('regDrop') }}
    </AppButton>
  </div>
</template>
