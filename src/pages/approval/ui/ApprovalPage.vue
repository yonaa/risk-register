<script setup lang="ts">
import { ref, defineAsyncComponent } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  inherentScore,
  unitById,
  currentUser,
  roleName,
  logAudit,
  openRisk,
  ScoreBadge,
  StatusBadge,
  visibleRisks,
} from '@/entities/risk'
import { AppButton } from '@/shared/ui'

const ReturnRiskDialog = defineAsyncComponent(() => import('./ReturnRiskDialog.vue'))

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const COLUMNS = ['Draft', 'Submitted', 'Reviewed', 'Approved']

const returningCode = ref<string | null>(null)

/** Champions/owners submit their own unit's (or child unit's) risks; only the Risk Manager reviews, approves or returns. */
function canAct(risk: any, action: string) {
  const user = currentUser()

  if (action === 'submit') {
    const isOwnUnit = user.s === risk.u || unitById(risk.u)?.p === user.s

    return (user.r === 'champ' || user.r === 'owner') && isOwnUnit
  }

  if (action === 'review' || action === 'approve' || action === 'return') {
    return user.r === 'rm'
  }

  return false
}

const risksInColumn = (column: string) =>
  visibleRisks().filter((risk: any) => risk.st === column || (column === 'Draft' && risk.st === 'Returned'))

const findRisk = (code: string) => registerState.value.risks.find((risk: any) => risk.code === code)

function setStatus(code: string, status: string) {
  const risk = findRisk(code)

  risk.st = status
  risk.rn = ''
  logAudit(status, code)
}

function confirmReturn(note: string) {
  const risk = findRisk(returningCode.value!)

  risk.st = 'Returned'
  risk.rn = note
  logAudit('Returned', risk.code + ': ' + risk.rn)
  returningCode.value = null
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('approval') }}</h1>
      <p class="sub">{{ translate('apprSub') }}</p>
    </div>

    <div class="pill">
      {{ translate('actas') }}: {{ currentUser().n }} · {{ roleName(currentUser().r) }}
    </div>
  </div>

  <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))]">
    <div
      v-for="column in COLUMNS"
      :key="column"
      class="card"
    >
      <h2>{{ translate(column) }} <span class="dim">{{ risksInColumn(column).length }}</span></h2>

      <div
        v-for="risk in risksInColumn(column)"
        :key="risk.code"
        class="border border-solid border-bd p-[10px] mb-2"
      >
        <div class="flex gap-2 items-center">
          <span
            class="code cursor-pointer"
            role="link"
            tabindex="0"
            @click="openRisk(risk.code)"
            @keydown.enter="openRisk(risk.code)"
          >{{ risk.code }}</span>
          <ScoreBadge :score="inherentScore(risk)" />
          <StatusBadge
            v-if="risk.st === 'Returned'"
            status="Returned"
          />
        </div>

        <div class="sm my-[6px]">{{ localize(risk.ev) }}</div>

        <div
          v-if="risk.rn"
          class="sm text-err"
        >
          {{ translate('note') }}: {{ risk.rn }}
        </div>

        <div class="flex gap-[6px] flex-wrap mt-[6px]">
          <AppButton
            v-if="column === 'Draft'"
            variant="primary"
            size="small"
            :disabled="!canAct(risk, 'submit')"
            @click="setStatus(risk.code, 'Submitted')"
          >
            {{ translate('submit') }}
          </AppButton>

          <template v-if="column === 'Submitted'">
            <AppButton
              variant="primary"
              size="small"
              :disabled="!canAct(risk, 'review')"
              @click="setStatus(risk.code, 'Reviewed')"
            >
              {{ translate('review') }}
            </AppButton>
            <AppButton
              variant="danger"
              size="small"
              :disabled="!canAct(risk, 'return')"
              @click="returningCode = risk.code"
            >
              {{ translate('ret') }}
            </AppButton>
          </template>

          <template v-if="column === 'Reviewed'">
            <AppButton
              variant="primary"
              size="small"
              :disabled="!canAct(risk, 'approve')"
              @click="setStatus(risk.code, 'Approved')"
            >
              {{ translate('approve') }}
            </AppButton>
            <AppButton
              variant="danger"
              size="small"
              :disabled="!canAct(risk, 'return')"
              @click="returningCode = risk.code"
            >
              {{ translate('ret') }}
            </AppButton>
          </template>
        </div>
      </div>

      <p
        v-if="!risksInColumn(column).length"
        class="dim sm"
      >
        —
      </p>
    </div>
  </div>

  <ReturnRiskDialog
    v-if="returningCode"
    :risk-code="returningCode"
    @close="returningCode = null"
    @confirm="confirmReturn"
  />
</template>
