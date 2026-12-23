<script setup lang="ts">
/** Step 2: risk event, root causes (repeatable list, at least one) and qualitative impact. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, objectiveById, groupLibraryItems, libraryEvents, libraryPool, applyLibraryPick, currentRisk, logAudit } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import { isNegatedObjective } from '../../model/register'
import { sectorLibraryObjectives, setRiskField } from '../../model/risk-form'
import { inputValue } from '../../model/risk-form'
import LibPick from '../LibPick.vue'
import ListItemHeader from '../ListItemHeader.vue'

defineProps<{ inExcelForm?: boolean }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const isIndonesian = computed(() => registerState.value.lang === 'id')

const eventLibraryItems = computed(() => {
  const libraryObjectives = sectorLibraryObjectives()
  const eventItems = libraryEvents(risk.value).map(([objectiveIndex, eventIndex, libraryEvent]) => [
    objectiveIndex + '.' + eventIndex,
    localize(libraryEvent.n),
    objectiveIndex,
  ])

  return groupLibraryItems(risk.value, eventItems, (item) => libraryObjectives[item[2]].f)
    .map((item) => [item[0], item[1], item[3]])
})

function setCause(causeIndex: number, event: Event) {
  risk.value.ca[causeIndex] = inputValue(event)
  logAudit('Edit cause', risk.value.code)
}

const removeCause = (causeIndex: number) => risk.value.ca.length > 1 && risk.value.ca.splice(causeIndex, 1)

const causeLibraryItems = computed(() =>
  libraryPool(risk.value).flatMap(([objectiveIndex, eventIndex, libraryEvent]: any) =>
    libraryEvent.ca.map((cause: any, causeIndex: number) => [
      objectiveIndex + '.' + eventIndex + '.' + causeIndex,
      localize(cause),
    ]),
  ),
)
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">2 · </template>{{ translate('s2') }}
    </h2>
    <p class="sm mut">{{ translate('objective') }}: {{ localize(objectiveById(risk.o)?.n) }}</p>

    <LibPick
      :items="eventLibraryItems"
      @pick="applyLibraryPick('e', $event, risk)"
    />

    <label class="f">
      <span>{{ translate('event') }}</span>
      <textarea
        :value="localize(risk.ev)"
        @change="setRiskField(risk, 'ev', $event)"
      ></textarea>
      <small>
        {{ isIndonesian
          ? 'Peristiwa tidak pasti yang menghambat sasaran — bukan negasi sasaran.'
          : 'An uncertain event that blocks the objective — not the objective negated.' }}
      </small>
    </label>

    <!-- soft, dismissible hint: the user may keep the text -->
    <div
      v-if="isNegatedObjective(localize(risk.ev)) && !risk.negOk"
      class="sm dim flex gap-[8px] items-start -mt-[4px] mb-[10px]"
      role="note"
    >
      <Icon name="info" />
      <span class="flex-1">{{ translate('negHint') }}</span>
      <AppButton
        size="small"
        @click="risk.negOk = 1"
      >
        {{ pickLanguage('Hide|Sembunyikan') }}
      </AppButton>
    </div>

    <LibPick
      :items="causeLibraryItems"
      @pick="applyLibraryPick('c', $event, risk)"
    />

    <template
      v-for="(cause, causeIndex) in risk.ca"
      :key="causeIndex"
    >
      <ListItemHeader
        :removable="risk.ca.length > 1"
        @remove="removeCause(causeIndex)"
      >
        {{ translate('cause') }} {{ causeIndex + 1 }}
      </ListItemHeader>
      <textarea
        :value="localize(cause)"
        :aria-label="translate('cause') + ' ' + (causeIndex + 1)"
        @change="setCause(causeIndex, $event)"
      ></textarea>
    </template>

    <p class="sm dim mt-[4px] mb-[8px]">
      {{ isIndonesian
        ? 'Akar masalah. Penanganan nanti menyasar penyebab ini.'
        : 'The root problem. Treatment will target this cause.' }}
    </p>
    <AppButton
      class="mb-[12px]"
      @click="risk.ca.push('')"
    >
      {{ pickLanguage('+ Add cause|+ Tambah penyebab') }}
    </AppButton>

    <label class="f">
      <span>{{ translate('qualImp') }}</span>
      <textarea
        :value="localize(risk.qi)"
        @change="setRiskField(risk, 'qi', $event)"
      ></textarea>
    </label>
  </div>
</template>
