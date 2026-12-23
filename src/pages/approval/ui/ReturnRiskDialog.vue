<script setup lang="ts">
import { ref } from 'vue'
import { translate } from '@/entities/risk'
import { AppButton, AppDialog } from '@/shared/ui'

defineProps<{ riskCode: string }>()

const emit = defineEmits<{ close: []; confirm: [note: string] }>()

const returnNote = ref('')
</script>

<template>
  <AppDialog
    :title="translate('ret') + ' · ' + riskCode"
    @close="emit('close')"
  >
    <label class="f">
      <span>{{ translate('note') }}</span>
      <textarea v-model="returnNote"></textarea>
    </label>

    <div class="foot">
      <AppButton @click="emit('close')">
        {{ translate('cancel') }}
      </AppButton>

      <AppButton
        variant="danger"
        @click="emit('confirm', returnNote)"
      >
        {{ translate('ret') }}
      </AppButton>
    </div>
  </AppDialog>
</template>
