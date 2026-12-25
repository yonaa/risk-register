<script setup lang="ts">
/** One KRI card: thresholds, trend, monthly values, escalation and projection. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  pickLanguage,
  MONTHS,
  kriRating,
  STATUS_COLORS,
  RATING_BANDS,
  RATING_BAND_COLORS,
  hasPermission,
  logAudit,
  openRisk,
  RatingChip,
  AbbreviationHint,
} from '@/entities/risk'
import { AppButton, LimitChart } from '@/shared/ui'
import type { KriCardModel } from '../model/kri-card'

const props = defineProps<{ card: KriCardModel }>()

const emit = defineEmits<{ escalate: [riskCode: string] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const monthNames = computed<string[]>(() => (MONTHS as any)[registerState.value.lang])
const canMonitor = computed(() => hasPermission('mon', props.card.risk.code))
const permissionTitle = computed(() => canMonitor.value ? undefined : translate('noPerm'))
const highComparator = computed(() => props.card.kri.d === 'down' ? '<' : '>')

const isDetailsOpen = computed(() => {
  const { status, kri } = props.card

  return !(status === 'Normal' && !kri.hl && kri.pj == null)
})

const inputValue = (event: Event) => (event.target as HTMLInputElement).value

function setMonthValue(monthIndex: number, event: Event) {
  const risk = props.card.risk
  const value = inputValue(event)

  if (value === '') {
    (event.target as HTMLInputElement).value = risk.kv[monthIndex] ?? ''
    return
  }

  risk.kv[monthIndex] = +value

  for (let earlierIndex = 0; earlierIndex < risk.kv.length; earlierIndex++) {
    if (risk.kv[earlierIndex] == null) {
      risk.kv[earlierIndex] = risk.kv[earlierIndex - 1] ?? +value
    }
  }

  logAudit('KRI value', risk.code)
}

function setKriField(fieldName: string, event: Event) {
  const value = inputValue(event)

  if (fieldName === 'hl') {
    props.card.risk.kri[fieldName] = value
  } else {
    props.card.risk.kri[fieldName] = value === '' ? null : +value
  }

  logAudit('KRI ' + fieldName, props.card.risk.code)
}
</script>

<template>
  <div class="card">
    <div class="flex gap-[8px] items-center mb-[6px]">
      <span
        class="code cursor-pointer"
        @click="openRisk(card.risk.code)"
      >{{ card.risk.code }}</span>
      <span class="ml-auto"><RatingChip :band-index="card.currentBandIndex" /></span>
      <span
        class="badge"
        :style="{ color: STATUS_COLORS[card.status] }"
      >{{ translate(card.status) }}</span>
    </div>
    <b>{{ localize(card.kri.n) }}</b>
    <div class="sm mut">
      <AbbreviationHint
        text="RA"
        meaning="Risk appetite threshold|Batas selera risiko"
      /> {{ card.comparator }} {{ card.kri.a }}
      · <AbbreviationHint
        text="RT"
        meaning="Risk tolerance threshold|Batas toleransi risiko"
      /> {{ card.comparator }} {{ card.kri.t }} {{ card.unitLabel }}
      · {{ translate('current') }}:
      <b :style="{ color: RATING_BAND_COLORS[card.currentBandIndex] }">{{ card.currentValue }}</b>
    </div>
    <div class="sm dim">
      L {{ card.comparator }} {{ card.kri.b[0] }}
      · LTM {{ card.comparator }} {{ card.kri.b[1] }}
      · M {{ card.comparator }} {{ card.kri.b[2] }}
      · MTH {{ card.comparator }} {{ card.kri.b[3] }}
      · H {{ highComparator }} {{ card.kri.b[3] }}
    </div>
    <LimitChart
      :id="'kri-' + card.risk.code"
      :label="localize(card.kri.n)"
      :values="card.risk.kv"
      :months="monthNames"
      :unit="card.unitLabel"
      :tolerance="card.kri.t"
      :appetite="card.kri.a"
      :higher-is-better="card.kri.d === 'down'"
      :language="registerState.lang"
      :tolerance-name="pickLanguage('Tolerance|Toleransi')"
      :appetite-name="pickLanguage('Appetite|Selera')"
    />
    <div class="mo grid-cols-6">
      <label
        v-for="(monthValue, monthIndex) in card.monthValues"
        :key="monthIndex"
        class="sm dim flex flex-col"
      >
        {{ monthNames[monthIndex] }}
        <b v-if="monthValue == null">—</b>
        <b
          v-else
          :style="{ color: RATING_BAND_COLORS[kriRating(card.kri, monthValue)] }"
        >{{ RATING_BANDS[kriRating(card.kri, monthValue)] }}</b>
        <input
          type="number"
          step="any"
          class="min-h-[30px] py-[3px] px-[5px] w-full"
          :value="monthValue ?? ''"
          :disabled="!canMonitor"
          :title="permissionTitle"
          @change="setMonthValue(monthIndex, $event)"
        >
      </label>
    </div>
    <template v-if="card.status === 'Breach'">
      <div
        v-if="card.escalatedAction"
        class="alert o"
      >
        {{ translate('escDone') }} {{ localize(card.escalatedAction.n) }}
      </div>
      <template v-else>
        <div class="alert e">{{ translate('escMsg') }}</div>
        <AppButton
          size="small"
          :disabled="!canMonitor"
          :title="permissionTitle"
          @click="emit('escalate', card.risk.code)"
        >
          {{ translate('escAdd') }}
        </AppButton>
      </template>
    </template>
    <details
      :open="isDetailsOpen"
      class="mt-[8px]"
    >
      <summary class="sm cursor-pointer mb-[6px]">{{ translate('more') }}</summary>
      <label class="f">
        <span>{{ translate('hl') }}</span>
        <textarea
          class="min-h-[44px]"
          :value="card.kri.hl || ''"
          :disabled="!canMonitor"
          :title="permissionTitle"
          @change="setKriField('hl', $event)"
        ></textarea>
      </label>
      <div class="row">
        <label class="f">
          <span>{{ translate('proj') }} <RatingChip :band-index="card.projectedBandIndex" /></span>
          <input
            type="number"
            step="any"
            :value="card.kri.pj ?? ''"
            :disabled="!canMonitor"
            :title="permissionTitle"
            @change="setKriField('pj', $event)"
          >
        </label>
        <label class="f">
          <span>{{ translate('projBy') }}</span>
          <select
            :disabled="!canMonitor"
            :title="permissionTitle"
            @change="setKriField('pa', $event)"
          >
            <option
              value=""
              :selected="card.kri.pa == null"
            >
              —
            </option>
            <option
              v-for="(action, actionIndex) in card.risk.acts"
              :key="actionIndex"
              :value="actionIndex"
              :selected="card.kri.pa === actionIndex"
            >
              {{ localize(action.n).slice(0, 60) }}
            </option>
          </select>
        </label>
      </div>
      <div
        v-if="card.projectedBandIndex != null && card.projectedBandIndex < card.currentBandIndex && card.kri.pa == null"
        class="alert w"
      >
        {{ translate('projNo') }}
      </div>
    </details>
  </div>
</template>
