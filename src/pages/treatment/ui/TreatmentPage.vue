<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  MONTHS,
  treatmentTerm,
  formatRupiahShort,
  inherentScore,
  residualScore,
  actionProgress,
  riskProgress,
  filteredRisks,
  hasPermission,
  logAudit,
  openRisk,
  ScoreBadge,
} from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risksWithActions = computed(() => filteredRisks().filter((risk: any) => risk.acts.length))
const monthNames = computed<string[]>(() => (MONTHS as any)[registerState.value.lang])

const setPeriod = (event: Event) => {
  registerState.value.period = +(event.target as HTMLSelectElement).value
}

/** Month cell cycles empty → planned → realised → empty. */
function cycleMonth(risk: any, actionIndex: number, monthIndex: number) {
  const action = risk.acts[actionIndex]

  if (!action.pl[monthIndex]) {
    action.pl[monthIndex] = 1
  } else if (!action.re[monthIndex]) {
    action.re[monthIndex] = 1
  } else {
    action.pl[monthIndex] = 0
    action.re[monthIndex] = 0
  }

  logAudit('Treatment month', risk.code + ' #' + (actionIndex + 1) + ' ' + (MONTHS as any).en[monthIndex])
}

function monthCellClass(action: any, planned: any, monthIndex: number) {
  const isRealised = Boolean(action.re[monthIndex])
  const isPlannedOnly = Boolean(planned) && !isRealised

  return {
    re: isRealised,
    pl: isPlannedOnly,
    late: isPlannedOnly && monthIndex <= registerState.value.period,
  }
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ treatmentTerm() }}</h1>
      <p class="sub">{{ translate('trSub') }}</p>
    </div>

    <label class="f m-0 flex-[0_1_200px]">
      <span>{{ translate('period2') }}</span>

      <select @change="setPeriod">
        <option
          v-for="(monthName, monthIndex) in monthNames"
          :key="monthIndex"
          :value="monthIndex"
          :selected="monthIndex === registerState.period"
        >
          {{ monthName }} 2026
        </option>
      </select>
    </label>
  </div>

  <p class="sm mut">{{ translate('legendMo') }}</p>

  <div
    v-for="risk in risksWithActions"
    :key="risk.code"
    class="card mb-3"
  >
    <div class="flex gap-[10px] items-center flex-wrap mb-[10px]">
      <span
        class="code cursor-pointer"
        @click="openRisk(risk.code)"
      >{{ risk.code }}</span>
      <b class="flex-1">{{ localize(risk.ev) }}</b>
      <ScoreBadge :score="inherentScore(risk)" /> → <ScoreBadge :score="residualScore(risk)" />
      <span class="pill">{{ risk.strat }}</span>
      <span class="pill">{{ translate('progress') }} {{ riskProgress(risk) }}%</span>
    </div>

    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th class="w-[34%]">{{ translate('action') }}</th>
            <th>PIC</th>
            <th class="r">{{ translate('cost') }}</th>
            <th class="min-w-[300px]">
              <div class="mo gap-[2px]">
                <span
                  v-for="(monthName, monthIndex) in monthNames"
                  :key="monthIndex"
                  class="sm text-center"
                  :class="{ 'text-[var(--pink)]': monthIndex === registerState.period }"
                >{{ monthName }}</span>
              </div>
            </th>
            <th>{{ translate('progress') }}</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(action, actionIndex) in risk.acts"
            :key="actionIndex"
          >
            <td>
              {{ actionIndex + 1 }}.
              <template v-if="action.esc">
                <span class="badge text-err">ESC</span>{{ ' ' }}
              </template>
              <template v-if="action.k === 'ctl'">
                <span class="pill">{{ translate('kCtl') }}</span>{{ ' ' }}
              </template>
              {{ localize(action.n) }}
            </td>

            <td class="nw">{{ action.ow }}</td>

            <td class="r nw">{{ formatRupiahShort(action.c) }}</td>

            <td>
              <div class="mo">
                <button
                  v-for="(planned, monthIndex) in action.pl"
                  :key="monthIndex"
                  :aria-label="monthNames[monthIndex]"
                  :class="monthCellClass(action, planned, monthIndex)"
                  :disabled="!hasPermission('mon', risk.code)"
                  :title="hasPermission('mon', risk.code) ? undefined : translate('noPerm')"
                  @click="cycleMonth(risk, actionIndex, monthIndex)"
                ></button>
              </div>
            </td>

            <td class="nw">
              {{ actionProgress(action).pct }}%<template v-if="actionProgress(action).late">
                {{ ' ' }}<span class="sm text-err">· {{ translate('late') }}</span>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <p
    v-if="!risksWithActions.length"
    class="mut"
  >
    {{ translate('noRisk') }}
  </p>
</template>
