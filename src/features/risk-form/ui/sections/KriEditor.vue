<script setup lang="ts">
/** One risk indicator: name, unit, breach direction, appetite RA, tolerance RT and the 5 rating bands. */
import { computed } from 'vue'
import { RatingChip, translate, localize, normalizeKri, kriBandLimits, isKriValid, RATING_BANDS } from '@/entities/risk'
import { inputValue } from '../../model/risk-form'

const props = defineProps<{ kri: any }>()

const kri = computed(() => normalizeKri(props.kri))

/** Appetite and tolerance pin bands 1 and 2; changing the direction recomputes all band limits. */
function setKriField(field: string, event: Event, bandIndex?: number) {
  const value = inputValue(event)

  if (field === 'b') {
    kri.value.b[bandIndex!] = +value

    return
  }

  kri.value[field] = field === 't' || field === 'a' ? +value : value

  if (field === 'd') {
    kri.value.b = kriBandLimits(kri.value)
  } else {
    kri.value.b[1] = kri.value.a
    kri.value.b[2] = kri.value.t
  }
}
</script>

<template>
  <label class="f">
    <span>{{ translate('kriName') }}</span>
    <input
      :value="localize(kri.n)"
      @change="setKriField('n', $event)"
    >
  </label>

  <div class="row">
    <label class="f">
      <span>{{ translate('kunit') }}</span>
      <input
        :value="localize(kri.u)"
        @change="setKriField('u', $event)"
      >
    </label>

    <label class="f">
      <span>{{ translate('dir') }}</span>
      <select
        :value="kri.d"
        @change="setKriField('d', $event)"
      >
        <option value="up">{{ translate('above') }}</option>
        <option value="down">{{ translate('below') }}</option>
      </select>
    </label>
  </div>

  <div class="row">
    <label class="f">
      <span>{{ translate('app2') }}</span>
      <input
        type="number"
        step="any"
        :value="kri.a"
        @change="setKriField('a', $event)"
      >
      <small>{{ translate('raHint') }}</small>
    </label>

    <label class="f">
      <span>{{ translate('tol') }}</span>
      <input
        type="number"
        step="any"
        :value="kri.t"
        @change="setKriField('t', $event)"
      >
      <small>{{ translate('rtHint') }}</small>
    </label>
  </div>

  <details :open="!isKriValid(kri)">
    <summary class="sm cursor-pointer mt-[4px] mb-[8px]">{{ translate('bandsT') }}</summary>

    <div class="f">
      <span>{{ translate('bands') }}</span>
      <div class="flex gap-[8px] items-end flex-wrap">
        <span
          v-for="(bandLimit, bandIndex) in kri.b"
          :key="bandIndex"
          class="sm flex flex-col gap-[4px] flex-[1_1_90px]"
        >
          <RatingChip :band-index="bandIndex" />
          {{ kri.d === 'down' ? '≥' : '≤' }}
          <input
            type="number"
            step="any"
            :value="bandLimit"
            :disabled="bandIndex === 1 || bandIndex === 2"
            :aria-label="RATING_BANDS[bandIndex]"
            @change="setKriField('b', $event, bandIndex)"
          >
        </span>

        <span class="sm flex-[1_1_90px] pb-[8px]">
          <RatingChip :band-index="4" />
          {{ kri.d === 'down' ? '<' : '>' }} {{ kri.b[3] }}
        </span>
      </div>
    </div>
  </details>

  <div
    v-if="!isKriValid(kri)"
    class="alert w"
  >
    {{ translate('kriBad') }}
  </div>
</template>
