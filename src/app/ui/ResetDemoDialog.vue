<script setup lang="ts">
/** Confirms resetting the demo; config managers can also reset the shared config. */
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { AppButton, AppDialog } from '@/shared/ui'
import { useRiskStore, translate, hasPermission } from '@/entities/risk'

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)
const { resetToDemo } = riskStore

const includeConfig = ref(false)

function closeDialog() {
  viewState.value.resetOpen = false
}

function confirmReset() {
  resetToDemo(hasPermission('conf') && includeConfig.value)
  includeConfig.value = false
}
</script>

<template>
  <AppDialog
    :title="translate('resetDemo')"
    @close="closeDialog"
  >
    <p>{{ translate('resetQ') }}</p>

    <label
      v-if="hasPermission('conf')"
      class="flex gap-2 items-start my-[10px]"
    >
      <input
        v-model="includeConfig"
        type="checkbox"
        class="w-auto mt-[3px]"
      >
      <span class="sm">{{ translate('resetCfg') }}</span>
    </label>

    <div class="foot">
      <AppButton @click="closeDialog">
        {{ translate('cancel') }}
      </AppButton>
      <AppButton
        variant="danger"
        @click="confirmReset"
      >
        {{ translate('resetDemo') }}
      </AppButton>
    </div>
  </AppDialog>
</template>
