<script setup lang="ts">
/** Step 1: unit, type, objective and owner of the current risk. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, objectiveById, riskUnits, groupLibraryItems, applyLibraryPick, currentRisk, logAudit } from '@/entities/risk'
import { sectorLibraryObjectives, setRiskField, inputValue } from '../../model/risk-form'
import LibPick from '../LibPick.vue'

defineProps<{ inExcelForm?: boolean }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const libraryObjectives = computed(() => sectorLibraryObjectives())
const objective = computed(() => objectiveById(risk.value.o))
const isMeasurable = computed(() => /\d/.test(localize(objective.value?.n)))

const unitObjectives = computed(() =>
  registerState.value.objs.filter((unitObjective: any) => unitObjective.u === risk.value.u),
)

const objectiveLibraryItems = computed(() =>
  groupLibraryItems(
    risk.value,
    libraryObjectives.value.map((libraryObjective: any, objectiveIndex: number) => [objectiveIndex, localize(libraryObjective.n)]),
    (item) => libraryObjectives.value[item[0]].f,
  ),
)

function setObjectiveName(event: Event) {
  const currentObjective = objectiveById(risk.value.o)

  if (currentObjective) {
    currentObjective.n = inputValue(event)
    logAudit('Edit objective', risk.value.code)
  }
}
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">1 · </template>{{ translate('s1') }}
    </h2>

    <LibPick
      :items="objectiveLibraryItems"
      @pick="applyLibraryPick('o', $event, risk)"
    />

    <div class="row">
      <label class="f">
        <span>{{ translate('unit') }}</span>
        <select
          :value="risk.u"
          @change="setRiskField(risk, 'u', $event)"
        >
          <option
            v-for="unit in riskUnits()"
            :key="unit.id"
            :value="unit.id"
          >
            {{ localize(unit.n) + (unit.t === 'section' ? ' (seksi)' : '') }}
          </option>
        </select>
      </label>

      <label class="f">
        <span>{{ translate('type') }}</span>
        <select
          :value="risk.tp"
          @change="setRiskField(risk, 'tp', $event)"
        >
          <option
            v-for="riskType in ['Threat', 'Opportunity']"
            :key="riskType"
            :value="riskType"
          >
            {{ translate(riskType) }}
          </option>
        </select>
      </label>

      <label class="f">
        <span>{{ translate('period') }}</span>
        <input
          value="FY 2026"
          disabled
        >
      </label>
    </div>

    <label class="f">
      <span>{{ translate('objective') }}</span>
      <select
        :value="risk.o"
        @change="setRiskField(risk, 'o', $event)"
      >
        <option
          v-for="unitObjective in unitObjectives"
          :key="unitObjective.id"
          :value="unitObjective.id"
        >
          {{ localize(unitObjective.n) }}
        </option>
        <option value="_new">{{ translate('newObj') }}</option>
      </select>
    </label>

    <template v-if="objective">
      <label class="f">
        <span>{{ translate('objective') }} — {{ translate('rename').toLowerCase() }}</span>
        <input
          :value="localize(objective.n)"
          @change="setObjectiveName"
        >
      </label>

      <div
        class="alert"
        :class="isMeasurable ? 'o' : 'w'"
      >
        {{ isMeasurable ? translate('measOk') : translate('measurable') }}
      </div>
    </template>

    <div
      v-if="!inExcelForm"
      class="row"
    >
      <label class="f">
        <span>{{ translate('owner') }}</span>
        <input
          :value="risk.owner || ''"
          @change="setRiskField(risk, 'owner', $event)"
        >
      </label>

      <label class="f">
        <span>{{ translate('ownerPos') }}</span>
        <input
          :value="localize(risk.pos)"
          @change="setRiskField(risk, 'pos', $event)"
        >
      </label>
    </div>
  </div>
</template>
