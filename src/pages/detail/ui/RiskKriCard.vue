<script setup lang="ts">
/** KRI: the monitored indicator (kris[0]) with status, thresholds and trend; then every indicator when there are more. */
import { computed } from 'vue'
import { registerState, MONTHS, AbbreviationHint, translate, localize, pickLanguage, normalizeKri, kriStatus, STATUS_COLORS } from '@/entities/risk'
import { LimitChart, NumberedList } from '@/shared/ui'

const props = defineProps<{ risk: any }>()

const APPETITE_MEANING = 'Risk appetite threshold|Batas selera risiko'
const TOLERANCE_MEANING = 'Risk tolerance threshold|Batas toleransi risiko'

const kri = computed(() => normalizeKri(props.risk.kri))
const status = computed(() => (props.risk.kv.length ? kriStatus(props.risk) : null))
const currentValue = computed(() => (props.risk.kv.length ? props.risk.kv[props.risk.kv.length - 1] : '—'))
</script>

<template>
  <div class="card">
    <h2>KRI</h2>
    <template v-if="localize(kri.n)">
      <p>
        <b>{{ localize(kri.n) }}</b>
        <template v-if="status">
          · <span :style="{ color: STATUS_COLORS[status] }">{{ translate(status) }}</span>
        </template>
      </p>
      <p class="sm mut">
        <AbbreviationHint
          text="RA"
          :meaning="APPETITE_MEANING"
        /> {{ kri.a }} ·
        <AbbreviationHint
          text="RT"
          :meaning="TOLERANCE_MEANING"
        /> {{ kri.t }} {{ localize(kri.u) }} · {{ translate('current') }}: {{ currentValue }}
      </p>
      <LimitChart
        v-if="risk.kv.length > 1"
        :id="'detail-' + risk.code"
        :label="localize(kri.n)"
        :values="risk.kv"
        :months="(MONTHS as any)[registerState.lang]"
        :unit="localize(kri.u)"
        :tolerance="kri.t"
        :appetite="kri.a"
        :higher-is-better="kri.d === 'down'"
        :language="registerState.lang"
        :tolerance-name="pickLanguage('Tolerance|Toleransi')"
        :appetite-name="pickLanguage('Appetite|Selera')"
      />
    </template>
    <p
      v-else
      class="mut sm"
    >
      —
    </p>

    <template v-if="risk.kris.length > 1">
      <p class="sm mut mt-[10px] mx-0 mb-[4px]">{{ pickLanguage('All indicators|Semua indikator') }}</p>
      <NumberedList :items="risk.kris">
        <template #default="{ item }">
          {{ localize(item.n) }} <span class="sm dim">· <AbbreviationHint
            text="RT"
            :meaning="TOLERANCE_MEANING"
          /> {{ item.t }} {{ localize(item.u) }}</span>
        </template>
      </NumberedList>
    </template>
  </div>
</template>
