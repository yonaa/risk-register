<script setup lang="ts">
/** Modal dialog with scrim. Esc and scrim click emit close; the parent decides (e.g. ask before discarding input). */
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import { translate } from '@/entities/risk'
import { cn } from '@/shared/lib'
import { AppButton } from './button'

defineProps<{ title: string; wide?: boolean; closeBtn?: boolean }>()

const emit = defineEmits<{ close: [] }>()

const dialogBox = ref<HTMLElement>()

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('keydown', closeOnEscape)

  nextTick(() => {
    const firstField = dialogBox.value?.querySelector('input,textarea,select,button') as HTMLElement | null
    firstField?.focus()
  })
})

onBeforeUnmount(() => document.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <Teleport to="body">
    <div class="scrim" @click="emit('close')"></div>
    <div ref="dialogBox" :class="cn('modal', wide && 'w-[min(720px,94vw)]')" role="dialog" aria-modal="true" :aria-label="title">
      <h2>{{ title }}</h2>
      <slot />
      <div v-if="closeBtn" class="mt-2 text-right">
        <AppButton size="small" @click="emit('close')">{{ translate('close') }}</AppButton>
      </div>
    </div>
  </Teleport>
</template>
