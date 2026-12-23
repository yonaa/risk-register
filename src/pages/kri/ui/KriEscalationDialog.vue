<script setup lang="ts">
/** Adds an escalation action to a risk whose KRI is in breach. */
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, createAction, hasPermission, logAudit, toast } from '@/entities/risk'
import { AppButton, AppDialog } from '@/shared/ui'

const props = defineProps<{ riskCode: string }>()

const emit = defineEmits<{ close: [] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const actionName = ref('')
const actionOwner = ref('')

const canMonitor = computed(() => hasPermission('mon', props.riskCode))

function confirmEscalation() {
  const risk = registerState.value.risks.find((candidate: any) => candidate.code === props.riskCode)
  const trimmedName = actionName.value.trim()

  if (!trimmedName) {
    toast(translate('escNo'))
    return
  }

  const startMonth = Math.min(12, registerState.value.period + 2)
  const plannedMonths = Array.from({ length: 12 }, (_, monthIndex) => monthIndex + 1 >= startMonth ? 1 : 0)
  const action: any = createAction(trimmedName, actionOwner.value.trim(), 0, startMonth, 12, plannedMonths, Array(12).fill(0))

  action.k = 'act'
  action.esc = 1
  risk.acts.push(action)
  logAudit('Escalate KRI', risk.code + ': ' + trimmedName)
  emit('close')
}
</script>

<template>
  <AppDialog
    :title="translate('escAdd') + ' · ' + riskCode"
    @close="emit('close')"
  >
    <p class="sm mut">{{ translate('escMsg') }}</p>
    <label class="f">
      <span>{{ translate('action') }}</span>
      <textarea v-model="actionName"></textarea>
    </label>
    <label class="f">
      <span>PIC</span>
      <input v-model="actionOwner">
    </label>
    <div class="foot">
      <AppButton @click="emit('close')">{{ translate('cancel') }}</AppButton>
      <AppButton
        variant="primary"
        :disabled="!canMonitor"
        :title="canMonitor ? undefined : translate('noPerm')"
        @click="confirmEscalation"
      >
        {{ translate('escAdd') }}
      </AppButton>
    </div>
  </AppDialog>
</template>
