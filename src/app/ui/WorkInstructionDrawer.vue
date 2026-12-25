<script setup lang="ts">
/** Step-by-step work instruction drawer for training and assessors. */
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { AppButton } from '@/shared/ui'
import { useRiskStore, translate, isSimpleMode } from '@/entities/risk'
import { WORK_INSTRUCTIONS, SIMPLE_WORK_INSTRUCTIONS } from '../config/work-instruction'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const steps = computed(() => (isSimpleMode() ? SIMPLE_WORK_INSTRUCTIONS : WORK_INSTRUCTIONS))

const drawer = ref<HTMLElement>()

// focus inside, so Esc closes it straight away
onMounted(() => drawer.value?.focus())

function closeDrawer() {
  viewState.value.workInstructionOpen = false
}
</script>

<template>
  <div
    class="scrim"
    @click="closeDrawer"
  ></div>

  <div
    ref="drawer"
    class="drawer"
    tabindex="-1"
    role="dialog"
    :aria-label="translate('wi')"
    @keydown.esc="closeDrawer"
  >
    <div class="flex items-center mb-[10px]">
      <h2 class="m-0 flex-1">
        {{ translate('wi') }}
      </h2>
      <AppButton
        size="small"
        @click="closeDrawer"
      >
        {{ translate('close') }}
      </AppButton>
    </div>

    <p class="sm mut">
      {{ registerState.lang === 'id' ? 'Panduan langkah demi langkah untuk training dan asesor.' : 'Step-by-step guide for training and assessors.' }}
    </p>

    <div
      v-for="([stepPage, stepEnglish, stepIndonesian], stepIndex) in steps"
      :key="stepIndex"
      class="wi"
    >
      <b>{{ stepIndex + 1 }}</b>
      <span class="flex-1">{{ registerState.lang === 'id' ? stepIndonesian : stepEnglish }}</span>
      <RouterLink
        :to="'/' + stepPage"
        class="sm"
      >
        {{ translate('goto') }}
      </RouterLink>
    </div>
  </div>
</template>
