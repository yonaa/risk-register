<script setup lang="ts">
/** Simple wizard step 4 · Summary: the key fields and what is still missing before Submit. */
import { computed } from 'vue'
import { LevelBadge, translate, localize, pickLanguage, objectiveById, causeList, highestImpact, inherentScore, residualScore } from '@/entities/risk'
import { validateExcelForm } from '../../model/xlform'

const props = defineProps<{ risk: any }>()

const missing = computed(() => validateExcelForm(props.risk, true))
const actionNames = computed(() => props.risk.acts.map((action: any) => localize(action.n)).filter((name: string) => name.trim()))
</script>

<template>
  <table>
    <tbody>
      <tr>
        <th class="w-[34%] text-left mut">{{ pickLanguage('Objective|Sasaran') }}</th>
        <td>{{ localize(objectiveById(risk.o)?.n) || '—' }}</td>
      </tr>
      <tr>
        <th class="text-left mut">{{ pickLanguage('Risk|Risiko') }}</th>
        <td>{{ localize(risk.ev) || '—' }}</td>
      </tr>
      <tr>
        <th class="text-left mut">{{ pickLanguage('Causes|Penyebab') }}</th>
        <td>
          <ol
            v-if="causeList(risk).length"
            class="nl"
          >
            <li
              v-for="(cause, causeIndex) in causeList(risk)"
              :key="causeIndex"
            >
              {{ cause }}
            </li>
          </ol>
          <template v-else>—</template>
        </td>
      </tr>
      <tr>
        <th class="text-left mut">{{ pickLanguage('Before treatment|Sebelum penanganan') }}</th>
        <td>P{{ risk.P }} × I{{ highestImpact(risk) }} = {{ inherentScore(risk) }} <LevelBadge :score="inherentScore(risk)" /></td>
      </tr>
      <tr>
        <th class="text-left mut">{{ pickLanguage('After treatment|Sesudah penanganan') }}</th>
        <td>P{{ risk.rP }} × I{{ risk.rI }} = {{ residualScore(risk) }} <LevelBadge :score="residualScore(risk)" /></td>
      </tr>
      <tr>
        <th class="text-left mut">{{ translate('owner') }}</th>
        <td>{{ risk.owner || '—' }}</td>
      </tr>
      <tr>
        <th class="text-left mut">{{ pickLanguage('Actions|Tindakan') }}</th>
        <td>
          <ol
            v-if="actionNames.length"
            class="nl"
          >
            <li
              v-for="(actionName, actionIndex) in actionNames"
              :key="actionIndex"
            >
              {{ actionName }}
            </li>
          </ol>
          <template v-else>—</template>
        </td>
      </tr>
    </tbody>
  </table>

  <div
    v-if="missing.length"
    class="alert w mt-[10px]"
  >
    <b>{{ pickLanguage('Before submitting, complete:|Sebelum diajukan, lengkapi:') }}</b>
    <ul class="mt-[4px] mx-0 mb-0 ml-[18px] p-0">
      <li
        v-for="message in missing"
        :key="message"
      >
        {{ message }}
      </li>
    </ul>
  </div>
  <div
    v-else
    class="alert o mt-[10px]"
  >
    {{ pickLanguage('Ready to submit.|Siap diajukan.') }}
  </div>
</template>
