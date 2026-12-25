<script setup lang="ts">
/** Register table grouped by unit, then objective. */
import { computed } from 'vue'
import {
  translate,
  localize,
  inherentScore,
  residualScore,
  highestImpact,
  categoryById,
  controlById,
  objectiveById,
  unitName,
  formatRupiahShort,
  openRisk,
  ScoreBadge,
  LevelBadge,
  StatusBadge,
  causeList,
} from '@/entities/risk'
import { NumberedList } from '@/shared/ui'

const props = defineProps<{ risks: any[] }>()

const EFFECTIVENESS_DOT_CLASS: Record<string, string> = {
  Effective: 'bg-ok',
  Adequate: 'bg-warn',
  Weak: 'bg-err',
}

const riskGroups = computed(() => {
  const groups: { unitId: string; objectiveId: string; risks: any[] }[] = []
  const unitIds = new Set<string>(props.risks.map((risk) => risk.u))

  for (const unitId of unitIds) {
    const unitRisks = props.risks.filter((risk) => risk.u === unitId)
    const objectiveIds = new Set<string>(unitRisks.map((risk) => risk.o))

    for (const objectiveId of objectiveIds) {
      groups.push({
        unitId,
        objectiveId,
        risks: unitRisks.filter((risk) => risk.o === objectiveId),
      })
    }
  }

  return groups
})
</script>

<template>
  <div class="scroll card p-0">
    <table class="stack">
      <thead>
        <tr>
          <th>{{ translate('code') }}</th>
          <th>{{ translate('event') }}</th>
          <th>{{ translate('cause') }}</th>
          <th>{{ translate('cat') }}</th>
          <th>KRI</th>
          <th>{{ translate('control') }}</th>
          <th>P</th>
          <th>I</th>
          <th>{{ translate('score') }}</th>
          <th>{{ translate('level') }}</th>
          <th>{{ translate('impact') }} (Rp)</th>
          <th>{{ translate('res') }}</th>
          <th>{{ translate('appr') }}</th>
        </tr>
      </thead>
      <tbody>
        <template
          v-for="group in riskGroups"
          :key="group.unitId + '|' + group.objectiveId"
        >
          <tr class="grp">
            <td colspan="13">
              {{ unitName(group.unitId) }}
              <span class="mut font-normal">· {{ translate('objective') }}: {{ localize(objectiveById(group.objectiveId)?.n) }}</span>
            </td>
          </tr>
          <tr
            v-for="risk in group.risks"
            :key="risk.code"
            class="click"
            @click="openRisk(risk.code)"
            tabindex="0"
            @keydown.enter.self="openRisk(risk.code)"
          >
            <td class="code">{{ risk.code }}</td>
            <td>{{ localize(risk.ev) }}</td>
            <td><NumberedList :items="causeList(risk)" /></td>
            <td class="mut">{{ localize(categoryById(risk.cat).n) }}</td>
            <td><NumberedList :items="risk.kris.map((kri: any) => localize(kri.n)).filter(Boolean)" /></td>
            <td>
              <NumberedList :items="risk.ctrls.map(controlById).filter(Boolean)">
                <template #default="{ item }">
                  {{ localize(item.n) }}
                  <div class="sm dim">
                    <span
                      class="dot"
                      :class="EFFECTIVENESS_DOT_CLASS[item.e]"
                    ></span>{{ translate(item.e || '') }}
                  </div>
                </template>
              </NumberedList>
            </td>
            <td>{{ risk.P }}</td>
            <td>{{ highestImpact(risk) }}</td>
            <td><ScoreBadge :score="inherentScore(risk)" /></td>
            <td><LevelBadge :score="inherentScore(risk)" /></td>
            <td class="nw">{{ formatRupiahShort(risk.rp) }}</td>
            <td><ScoreBadge :score="residualScore(risk)" /></td>
            <td><StatusBadge :status="risk.st" /></td>
          </tr>
        </template>
        <tr v-if="!riskGroups.length">
          <td
            colspan="13"
            class="mut"
          >
            {{ translate('noRisk') }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
