<script setup lang="ts">
/**
 * 5x5 matrix for one risk: Inherent and Residual markers with a dashed arrow (effect of treatment).
 * `appetite` outlines every cell within appetite (score ≤ appetite) with a dashed line.
 * `filled` (risk form) fills the inherent cell and tints the residual cell instead of plain markers.
 * Without an inherent marker the matrix stays empty and shows `emptyHint` (form: until P and I are chosen).
 */
import { nextTick, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore } from '../store/risk.store'
import { LEVEL_BANDS, riskLevel } from '../model/scoring'
import { localize, pickLanguage } from '../model/localization'

export interface MatrixMarker {
  probability: number
  impact: number
  label: string
  title?: string
}

const props = defineProps<{
  inherent?: MatrixMarker | null
  residual?: MatrixMarker | null
  appetite?: number
  filled?: boolean
  emptyHint?: string
}>()

const PROBABILITIES = [5, 4, 3, 2, 1]
const IMPACTS = [1, 2, 3, 4, 5]

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const matrixElement = ref<HTMLElement>()
const arrow = ref<{ x1: number; y1: number; x2: number; y2: number } | null>(null)

const isAt = (marker: MatrixMarker | null | undefined, probability: number, impact: number) => (
  !!marker && marker.probability === probability && marker.impact === impact
)

function cellOpacity(probability: number, impact: number) {
  if (!props.filled) {
    return 10
  }

  if (isAt(props.inherent, probability, impact)) {
    return 90
  }

  return isAt(props.residual, probability, impact) ? 50 : 10
}

/** Arrow from the inherent to the residual marker, clipped to both marker edges; none when they share a cell. */
function drawArrow() {
  const container = matrixElement.value
  const inherentMarker = container?.querySelector('.mkI')
  const residualMarker = container?.querySelector('.mkR')

  if (!container || !inherentMarker || !residualMarker || inherentMarker.parentElement === residualMarker.parentElement) {
    arrow.value = null
    return
  }

  const box = container.getBoundingClientRect()
  const from = inherentMarker.getBoundingClientRect()
  const to = residualMarker.getBoundingClientRect()
  const startX = from.left + from.width / 2 - box.left
  const startY = from.top + from.height / 2 - box.top
  const endX = to.left + to.width / 2 - box.left
  const endY = to.top + to.height / 2 - box.top
  const distance = Math.hypot(endX - startX, endY - startY) || 1
  const unitX = (endX - startX) / distance
  const unitY = (endY - startY) / distance
  /** Distance from a marker's centre to its edge along the arrow, plus a 4px gap, so the line never covers the label. */
  const edgeOffset = (rect: DOMRect) => Math.min(
    unitX ? rect.width / 2 / Math.abs(unitX) : Infinity,
    unitY ? rect.height / 2 / Math.abs(unitY) : Infinity,
  ) + 4
  const startShare = edgeOffset(from) / distance
  const endShare = (distance - edgeOffset(to)) / distance

  const nextArrow = {
    x1: startX + (endX - startX) * startShare,
    y1: startY + (endY - startY) * startShare,
    x2: startX + (endX - startX) * endShare,
    y2: startY + (endY - startY) * endShare,
  }

  if (JSON.stringify(nextArrow) !== JSON.stringify(arrow.value)) {
    arrow.value = nextArrow
  }
}

const scheduleArrow = () => nextTick(drawArrow)

onMounted(() => {
  scheduleArrow()
  window.addEventListener('resize', drawArrow)
  document.addEventListener('toggle', scheduleArrow, true)
})

onUpdated(scheduleArrow)

onBeforeUnmount(() => {
  window.removeEventListener('resize', drawArrow)
  document.removeEventListener('toggle', scheduleArrow, true)
})
</script>

<template>
  <p
    v-if="!inherent && emptyHint"
    class="sm mut"
    data-fmh
  >
    {{ emptyHint }}
  </p>

  <div
    ref="matrixElement"
    class="mx arw"
  >
    <template
      v-for="probability in PROBABILITIES"
      :key="probability"
    >
      <div
        class="ax"
        :title="pickLanguage('Probability|Probabilitas') + ' ' + probability + ' · ' + localize(registerState.pc[probability - 1]?.n)"
      >
        P{{ probability }}
      </div>

      <div
        v-for="impact in IMPACTS"
        :key="impact"
        class="c"
        :class="{
          'sel dk': filled && isAt(inherent, probability, impact),
          tg: appetite != null && probability * impact <= appetite,
        }"
        :style="{ '--lc': riskLevel(probability * impact).c, '--op': cellOpacity(probability, impact) + '%' }"
      >
        <div v-if="isAt(inherent, probability, impact) || isAt(residual, probability, impact)">
          <span
            v-if="isAt(inherent, probability, impact)"
            class="mkI"
            :class="{ mk: !filled }"
            :title="inherent!.title"
          >{{ inherent!.label }}</span>
          <span
            v-if="isAt(residual, probability, impact)"
            class="mk mkR"
            :title="residual!.title"
          >{{ residual!.label }}</span>
        </div>

        <span
          v-else
          class="dim score"
        >{{ probability * impact }}</span>
      </div>
    </template>

    <div></div>
    <div
      v-for="impact in IMPACTS"
      :key="'i' + impact"
      class="ax"
      :title="pickLanguage('Impact|Dampak') + ' ' + impact"
    >
      I{{ impact }}
    </div>

    <svg
      v-if="arrow"
      class="ar"
      aria-hidden="true"
    >
      <defs>
        <marker
          id="arh"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path
            d="M0 0L10 5L0 10z"
            fill="var(--ink)"
          />
        </marker>
      </defs>
      <line
        :x1="arrow.x1"
        :y1="arrow.y1"
        :x2="arrow.x2"
        :y2="arrow.y2"
        stroke="var(--ink)"
        stroke-width="1.5"
        stroke-dasharray="4 3"
        opacity=".7"
        marker-end="url(#arh)"
      />
    </svg>
  </div>

  <div class="sm mut mt-2 flex flex-wrap gap-3">
    <span
      v-for="band in LEVEL_BANDS[registerState.std]"
      :key="band[0]"
    >
      <span
        class="dot"
        :style="{ background: band[1] }"
      ></span>{{ registerState.lang === 'id' ? band[3] : band[2] }}
    </span>
    <span class="dim">{{ pickLanguage('P = probability · I = impact|P = probabilitas · I = dampak') }}</span>
    <span class="basis-full">
      <slot name="legend" />
    </span>
  </div>
</template>
