<script setup lang="ts">
/** Step 4: existing controls (repeatable list of library control ids), each with type and effectiveness. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, controlById, libraryPool, applyLibraryPick, logAudit, currentRisk } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { inputValue } from '../../model/risk-form'
import LibPick from '../LibPick.vue'
import ListItemHeader from '../ListItemHeader.vue'

defineProps<{ inExcelForm?: boolean }>()

const CONTROL_TYPES = ['Preventive', 'Detective', 'Corrective']
const EFFECTIVENESS_LEVELS = ['Effective', 'Adequate', 'Weak']

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const isIndonesian = computed(() => registerState.value.lang === 'id')

/** Always show at least one (empty) control row. */
const controlIds = computed<string[]>(() => (risk.value.ctrls.length ? risk.value.ctrls : ['']))

const controlLibraryItems = computed(() =>
  libraryPool(risk.value).flatMap(([objectiveIndex, eventIndex, libraryEvent]: any) =>
    (libraryEvent.cx || [libraryEvent.ct]).map((libraryControl: any, controlIndex: number) => [
      objectiveIndex + '.' + eventIndex + '.' + controlIndex,
      localize(libraryControl.n) + ' · ' + translate(libraryControl.t),
    ]),
  ),
)

function setControlId(controlIndex: number, event: Event) {
  risk.value.ctrls[controlIndex] = inputValue(event)
  logAudit('Edit control', risk.value.code)
}

/** Edits the control in the library, so every risk using it changes too. */
function setControlField(controlId: string, field: string, event: Event) {
  const libraryControl = controlById(controlId)

  if (libraryControl) {
    libraryControl[field] = inputValue(event)
  }

  logAudit('Edit control', controlId)
}

function addControl() {
  const controls = risk.value.ctrls
  const firstControlId = registerState.value.ctrls[0]?.id || ''

  if (!controls.length) {
    controls.push(firstControlId)
  }

  const unusedControl = registerState.value.ctrls.find((control: any) => !controls.includes(control.id))
  controls.push(unusedControl?.id || firstControlId)
}

const removeControl = (controlIndex: number) => risk.value.ctrls.length > 1 && risk.value.ctrls.splice(controlIndex, 1)
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">4 · </template>{{ translate('s4') }}
    </h2>

    <LibPick
      :items="controlLibraryItems"
      @pick="applyLibraryPick('ct', $event, risk)"
    />

    <template
      v-for="(controlId, controlIndex) in controlIds"
      :key="controlIndex"
    >
      <ListItemHeader
        :removable="controlIds.length > 1"
        @remove="removeControl(controlIndex)"
      >
        {{ pickLanguage('Control|Kontrol') }} {{ controlIndex + 1 }}
      </ListItemHeader>

      <label class="f">
        <span>{{ translate('fromLib') }}</span>
        <select
          :value="controlId"
          @change="setControlId(controlIndex, $event)"
        >
          <option
            v-if="!controlId"
            value=""
          >
            —
          </option>
          <option
            v-for="libraryControl in registerState.ctrls"
            :key="libraryControl.id"
            :value="libraryControl.id"
          >
            {{ libraryControl.id + ' · ' + localize(libraryControl.n) }}
          </option>
        </select>
      </label>

      <div class="row">
        <label class="f">
          <span>{{ translate('ctype') }}</span>
          <select
            :value="controlById(controlId)?.t"
            :disabled="!controlId"
            @change="setControlField(controlId, 't', $event)"
          >
            <option
              v-for="controlType in CONTROL_TYPES"
              :key="controlType"
              :value="controlType"
            >
              {{ translate(controlType) }}
            </option>
          </select>
        </label>

        <label class="f">
          <span>{{ translate('eff') }}</span>
          <select
            :value="controlById(controlId)?.e"
            :disabled="!controlId"
            @change="setControlField(controlId, 'e', $event)"
          >
            <option
              v-for="effectiveness in EFFECTIVENESS_LEVELS"
              :key="effectiveness"
              :value="effectiveness"
            >
              {{ translate(effectiveness) }}
            </option>
          </select>
          <small>
            {{ isIndonesian
              ? 'Penilaian kualitatif. Mengubah ini mengubah kontrol di perpustakaan.'
              : 'Qualitative rating. Changing it updates the control in the library.' }}
          </small>
        </label>
      </div>

      <div
        v-if="controlById(controlId)?.e === 'Weak'"
        class="alert w"
      >
        {{ isIndonesian
          ? 'Kontrol lemah: pertimbangkan probabilitas lebih tinggi di step 5.'
          : 'Weak control: consider a higher probability in step 5.' }}
      </div>
    </template>

    <AppButton @click="addControl()">
      {{ pickLanguage('+ Add control|+ Tambah kontrol') }}
    </AppButton>
  </div>
</template>
