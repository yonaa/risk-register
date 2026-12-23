<script setup lang="ts">
/** Risk statement: objective, event, numbered root causes, impact, unit, status, owner contact, strategy. */
import { computed } from 'vue'
import { translate, localize, pickLanguage, objectiveById, causeList, unitName } from '@/entities/risk'
import { NumberedList } from '@/shared/ui'

const props = defineProps<{ risk: any }>()

const statementRows = computed(() => {
  const risk = props.risk

  const rows = [
    { label: translate('objective'), value: localize(objectiveById(risk.o)?.n) },
    { label: translate('event'), value: localize(risk.ev) },
    { label: translate('cause'), list: causeList(risk) },
    { label: translate('qualImp'), value: localize(risk.qi) },
    { label: translate('unit'), value: unitName(risk.u) },
    { label: pickLanguage('Risk status|Status risiko'), value: (risk.state || 'Active') + ' · ' + risk.tp + ' · FY 2026' },
    { label: translate('owner'), value: risk.owner || '—' },
    { label: translate('ownerPos'), value: localize(risk.pos) || '—' },
    { label: pickLanguage('Owner phone|No. HP pemilik'), value: risk.hp || '—' },
    { label: pickLanguage('Owner e-mail|E-mail pemilik'), value: risk.em || '—' },
    { label: translate('strategy'), value: risk.strat || '—' },
  ]

  if (risk.note) {
    rows.push({ label: translate('note'), value: risk.note })
  }

  return rows
})
</script>

<template>
  <div class="card">
    <h2>{{ translate('stmt') }}</h2>
    <table>
      <tr
        v-for="row in statementRows"
        :key="row.label"
      >
        <th class="w-[32%] text-left mut">{{ row.label }}</th>
        <td>
          <NumberedList
            v-if="row.list"
            :items="row.list"
          />
          <template v-else>{{ row.value }}</template>
        </td>
      </tr>
    </table>
  </div>
</template>
