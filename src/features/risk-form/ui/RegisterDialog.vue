<script setup lang="ts">
/**
 * Register popup (viewState.registerDraft). Esc / Cancel / scrim with changes shows the "Discard?" bar;
 * a second Esc keeps editing. Save creates a Draft and opens /detail/<code>.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, RISK_LIBRARY, librarySector, groupLibraryItems, libraryEvents, libraryPool, hasPermission } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import { isNegatedObjective, registerUnits, prefillRegister, applyRegisterLibraryPick, closeRegister, saveRegister } from '../model/register'
import LibPick from './LibPick.vue'
import ListItemHeader from './ListItemHeader.vue'
import DiscardBar from './DiscardBar.vue'
import FormErrors from './FormErrors.vue'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const draft = computed(() => viewState.value.registerDraft)
const isIndonesian = computed(() => registerState.value.lang === 'id')
const libraryObjectives = computed(() => (RISK_LIBRARY as any)[librarySector()].o)
const isMeasurable = computed(() => /\d/.test(localize(draft.value.obj)))
const isNegated = computed(() => isNegatedObjective(localize(draft.value.ev)))
const canRegister = computed(() => hasPermission('new'))
const objectiveInput = ref<HTMLInputElement>()

const objectiveItems = computed(() => groupLibraryItems(
  draft.value,
  libraryObjectives.value.map((objective: any, objectiveIndex: number) => [objectiveIndex, localize(objective.n)]),
  (item) => libraryObjectives.value[item[0]].f,
))

const eventItems = computed(() => groupLibraryItems(
  draft.value,
  libraryEvents(draft.value).map(([objectiveIndex, eventIndex, event]) => [objectiveIndex + '.' + eventIndex, localize(event.n), objectiveIndex]),
  (item) => libraryObjectives.value[item[2]].f,
).map((item) => [item[0], item[1], item[3]]))

const causeItems = computed(() => libraryPool(draft.value).flatMap(
  ([objectiveIndex, eventIndex, event]: any) => event.ca.map(
    (cause: any, causeIndex: number) => [objectiveIndex + '.' + eventIndex + '.' + causeIndex, localize(cause)],
  ),
))

const unitObjectives = computed(() => registerState.value.objs.filter(
  (objective: any) => objective.u === draft.value.u && localize(objective.n),
))

function setField(field: string, event: Event) {
  draft.value[field] = (event.target as HTMLInputElement).value
}

function changeUnit(event: Event) {
  const currentDraft = draft.value

  currentDraft.u = (event.target as HTMLSelectElement).value
  currentDraft.lib = { s: librarySector() }
  prefillRegister(currentDraft)
}

function pickFromLibrary(kind: string, path: string) {
  applyRegisterLibraryPick(kind, path)
  draft.value.err = null
}

function handleKeydown(event: KeyboardEvent) {
  const currentDraft = viewState.value.registerDraft

  if (event.key !== 'Escape' || !currentDraft) {
    return
  }

  event.preventDefault()

  if (currentDraft.ask) {
    currentDraft.ask = false
  } else {
    closeRegister()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  nextTick(() => objectiveInput.value?.focus())
})

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      class="scrim"
      @click="closeRegister()"
    ></div>

    <div
      class="modal w-[min(720px,94vw)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="regH"
    >
      <h2 id="regH">{{ translate('addRisk') }}</h2>
      <p class="sm mut -mt-[4px]">{{ translate('regIntro') }}</p>

      <DiscardBar
        v-if="draft.ask"
        :message="translate('regAsk')"
        @keep="draft.ask = false"
        @discard="closeRegister(true)"
      />

      <FormErrors
        v-if="draft.err"
        :errors="draft.err"
      />

      <fieldset
        :disabled="!canRegister"
        :title="canRegister ? undefined : translate('noPerm')"
        class="contents"
      >
        <div class="row">
          <label class="f">
            <span>{{ translate('unit') }} *</span>
            <select
              :value="draft.u"
              @change="changeUnit"
            >
              <option
                v-for="unit in registerUnits()"
                :key="unit.id"
                :value="unit.id"
              >
                {{ localize(unit.n) + (unit.t === 'section' ? ' (seksi)' : '') }}
              </option>
            </select>
          </label>

          <label class="f">
            <span>{{ translate('cat') }} *</span>
            <select
              :value="draft.cat"
              @change="setField('cat', $event)"
            >
              <option
                v-for="category in registerState.cats"
                :key="category.id"
                :value="category.id"
              >
                {{ localize(category.n) }}
              </option>
            </select>
          </label>
        </div>

        <LibPick
          :items="objectiveItems"
          @pick="pickFromLibrary('o', $event)"
        />

        <label class="f">
          <span>{{ translate('objective') }} *</span>
          <input
            ref="objectiveInput"
            :value="localize(draft.obj)"
            list="regObjs"
            @input="setField('obj', $event)"
          >
          <small>{{ isIndonesian ? 'Ketik baru atau pilih sasaran unit yang sudah ada.' : 'Type a new one or pick an existing objective of the unit.' }}</small>
        </label>

        <datalist id="regObjs">
          <option
            v-for="objective in unitObjectives"
            :key="objective.id"
            :value="localize(objective.n)"
          />
        </datalist>

        <div
          v-if="localize(draft.obj).trim()"
          class="alert"
          :class="isMeasurable ? 'o' : 'w'"
        >
          {{ isMeasurable ? translate('measOk') : translate('measurable') }}
        </div>

        <LibPick
          :items="eventItems"
          @pick="pickFromLibrary('e', $event)"
        />

        <label class="f">
          <span>{{ translate('event') }} *</span>
          <textarea
            rows="2"
            :value="localize(draft.ev)"
            @input="setField('ev', $event)"
          ></textarea>
          <small>{{ isIndonesian ? 'Peristiwa tidak pasti yang menghambat sasaran — bukan negasi sasaran.' : 'An uncertain event that blocks the objective — not the objective negated.' }}</small>
        </label>

        <div
          v-if="isNegated"
          class="sm dim -mt-[4px] mb-[10px]"
          role="note"
        >
          {{ translate('negHint') }}
        </div>

        <LibPick
          :items="causeItems"
          @pick="pickFromLibrary('c', $event)"
        />

        <template
          v-for="(cause, causeIndex) in draft.ca"
          :key="causeIndex"
        >
          <ListItemHeader
            :removable="draft.ca.length > 1"
            @remove="draft.ca.splice(causeIndex, 1)"
          >
            {{ translate('cause') }} {{ causeIndex + 1 }} *
          </ListItemHeader>
          <textarea
            rows="2"
            :value="localize(cause)"
            :aria-label="translate('cause') + ' ' + (causeIndex + 1)"
            @input="draft.ca[causeIndex] = ($event.target as HTMLTextAreaElement).value"
          ></textarea>
        </template>
        <AppButton
          class="mt-[8px] mb-[12px]"
          @click="draft.ca.push('')"
        >
          {{ pickLanguage('+ Add cause|+ Tambah penyebab') }}
        </AppButton>

        <div class="row">
          <label class="f">
            <span>{{ translate('owner') }} *</span>
            <input
              :value="localize(draft.owner)"
              @input="setField('owner', $event)"
            >
          </label>

          <label class="f">
            <span>{{ translate('ownerPos') }}</span>
            <input
              :value="localize(draft.pos)"
              @input="setField('pos', $event)"
            >
          </label>
        </div>
      </fieldset>

      <div class="foot">
        <AppButton @click="closeRegister()">
          {{ translate('cancel') }}
        </AppButton>

        <AppButton
          variant="primary"
          @click="saveRegister()"
        >
          <Icon name="save" />{{ translate('regSave') }}
        </AppButton>
      </div>
    </div>
  </Teleport>
</template>
