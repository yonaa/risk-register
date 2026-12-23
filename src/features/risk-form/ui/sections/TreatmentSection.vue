<script setup lang="ts">
/** Step 7: treatment strategy and the action plan aimed at the root causes: plan cost, realised cost and variance per action. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { AppButton } from '@/shared/ui'
import { useRiskStore, translate, localize, pickLanguage, treatmentTerm, formatRupiahShort, formatRupiahFull, isAboveAppetite, createAction, libraryPool, applyLibraryPick, currentRisk, causeList, numberedText, treatmentCost, realisedCost, costVariance } from '@/entities/risk'
import { setRiskField, inputValue } from '../../model/risk-form'
import LibPick from '../LibPick.vue'
import MonthSelect from './MonthSelect.vue'

defineProps<{ inExcelForm?: boolean }>()

const NUMERIC_ACTION_FIELDS = ['c', 'rc', 's', 'e']

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())

const strategies = computed(() =>
  risk.value.tp === 'Opportunity'
    ? ['EXPLOIT', 'ENHANCE', 'SHARE', 'ACCEPT']
    : ['AVOID', 'MITIGATE', 'TRANSFER', 'ACCEPT'],
)

const causesText = computed(() => numberedText(causeList(risk.value)).replace(/\n/g, ' '))
const totalVariance = computed(() => costVariance(treatmentCost(risk.value), realisedCost(risk.value)))

const varianceLabel = (action: any) => {
  const variance = action.rc ? costVariance(+action.c, +action.rc) : null

  return variance == null ? '= (real − plan) / plan' : pickLanguage('var. |varians ') + variance + '%'
}

const hasTreatmentAction = computed(() => risk.value.acts.some((action: any) => action.k !== 'ctl'))

const actionLibraryItems = computed(() =>
  libraryPool(risk.value).flatMap(([objectiveIndex, eventIndex, libraryEvent]: any) =>
    libraryEvent.acts.map((libraryAction: any, actionIndex: number) => [
      objectiveIndex + '.' + eventIndex + '.' + actionIndex,
      localize(libraryAction.n) + ' · ' + formatRupiahShort(libraryAction.c),
    ]),
  ),
)

/** Actions added after approval are marked as additions (Treatment changes report). */
function addAction() {
  const action: any = createAction('', '', 0, registerState.value.period + 1, 12, Array(12).fill(0), Array(12).fill(0))

  if (risk.value.st === 'Approved') {
    action.add = 1
  }

  risk.value.acts.push(action)
}

function removeAction(actionIndex: number) {
  risk.value.acts.splice(actionIndex, 1)
}

/** Changing the start or end month replans the action across the months in between. */
function setActionField(actionIndex: number, field: string, event: Event) {
  const action = risk.value.acts[actionIndex]
  const value = inputValue(event)
  action[field] = NUMERIC_ACTION_FIELDS.includes(field) ? +value : value

  if (field === 's' || field === 'e') {
    action.pl = action.pl.map((_planned: any, monthIndex: number) =>
      monthIndex + 1 >= action.s && monthIndex + 1 <= action.e ? 1 : 0,
    )
  }
}
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">7 · </template>{{ treatmentTerm() }}
    </h2>
    <p class="sm mut">{{ translate('cause') }}: {{ causesText }}</p>

    <LibPick
      :items="actionLibraryItems"
      @pick="applyLibraryPick('a', $event, risk)"
    />

    <label class="f">
      <span>{{ translate('strategy') }}</span>
      <select
        :value="risk.strat"
        @change="setRiskField(risk, 'strat', $event)"
      >
        <option
          v-for="strategy in strategies"
          :key="strategy"
          :value="strategy"
        >
          {{ strategy }}
        </option>
      </select>
    </label>

    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ translate('action') }}</th>
            <th>{{ translate('kind') }}</th>
            <th>PIC</th>
            <th>{{ translate('cost') }}</th>
            <th>{{ pickLanguage('Realised (Rp)|Realisasi (Rp)') }}</th>
            <th>{{ translate('start') }}</th>
            <th>{{ translate('end') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(action, actionIndex) in risk.acts"
            :key="actionIndex"
          >
            <td>
              <textarea
                :value="localize(action.n)"
                class="min-h-[44px] min-w-[240px]"
                @change="setActionField(actionIndex, 'n', $event)"
              ></textarea>
            </td>
            <td>
              <select
                :value="action.k || 'act'"
                class="w-[150px]"
                @change="setActionField(actionIndex, 'k', $event)"
              >
                <option value="act">{{ translate('kAct') }}</option>
                <option value="ctl">{{ translate('kCtl') }}</option>
              </select>
            </td>
            <td>
              <input
                :value="action.ow"
                class="w-[130px]"
                @change="setActionField(actionIndex, 'ow', $event)"
              >
            </td>
            <td>
              <input
                type="number"
                :value="action.c"
                class="w-[130px]"
                step="1000000"
                @change="setActionField(actionIndex, 'c', $event)"
              >
            </td>
            <td>
              <input
                type="number"
                :value="action.rc || ''"
                class="w-[130px]"
                step="1000000"
                :aria-label="pickLanguage('Realised cost|Biaya realisasi')"
                @change="setActionField(actionIndex, 'rc', $event)"
              >
              <div class="sm dim nw">{{ varianceLabel(action) }}</div>
            </td>
            <td>
              <MonthSelect
                :month="action.s"
                @change="setActionField(actionIndex, 's', $event)"
              />
            </td>
            <td>
              <MonthSelect
                :month="action.e"
                @change="setActionField(actionIndex, 'e', $event)"
              />
            </td>
            <td>
              <AppButton
                variant="danger"
                size="small"
                @click="removeAction(actionIndex)"
              >
                {{ translate('remove') }}
              </AppButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="sm dim">{{ translate('kAH') }}</p>

    <div class="flex gap-[10px] items-center mt-[10px] flex-wrap">
      <AppButton @click="addAction">{{ translate('addAct') }}</AppButton>
      <span class="mut sm">
        {{ translate('cost') }}: {{ formatRupiahFull(treatmentCost(risk)) }}
        <span class="dim">= Σ {{ pickLanguage('item costs|biaya per item') }}</span>
        <template v-if="realisedCost(risk)">
          · {{ pickLanguage('realised |realisasi ') }}{{ formatRupiahFull(realisedCost(risk)) }}<template v-if="totalVariance != null"> ({{ totalVariance }}%)</template>
        </template>
      </span>
      <RouterLink
        to="/treatment"
        class="sm ml-auto"
      >
        {{ treatmentTerm() }} — {{ translate('plan') }} vs {{ translate('real') }} →
      </RouterLink>
    </div>

    <div
      v-if="isAboveAppetite(risk) && !hasTreatmentAction"
      class="alert e"
    >
      {{ translate('overMsg') }}
    </div>
  </div>
</template>
