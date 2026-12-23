<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/shared/lib'
import { buttonVariants, type ButtonVariants } from './button.variants'

const props = withDefaults(defineProps<{
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  type?: 'button' | 'submit'
  class?: string
}>(), { type: 'button' })

const buttonClass = computed(() => cn(buttonVariants({ variant: props.variant, size: props.size }), props.class))
</script>

<template>
  <button :type="type" :class="buttonClass">
    <slot />
  </button>
</template>
