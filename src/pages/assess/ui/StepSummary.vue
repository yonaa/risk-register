<script setup lang="ts">
/** What steps 1–4 say, shown above the inherent analysis. */
import { computed } from 'vue'
import { translate, pickLanguage, localize, objectiveById, categoryById, controlById, causeList } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

const rows = computed(() => {
  const { risk } = props
  const kriNames = (risk.kris || []).map((kri: any) => localize(kri.n))
  const controlNames = risk.ctrls.map(controlById).filter(Boolean).map((control: any) => localize(control.n))

  return [
    [translate('objective'), localize(objectiveById(risk.o)?.n)],
    [translate('event'), localize(risk.ev)],
    [translate('cause'), causeList(risk).join('; ')],
    [translate('cat') + ' · KRI', [localize(categoryById(risk.cat)?.n), ...kriNames].filter(Boolean).join(' · ')],
    [translate('control'), controlNames.join('; ')],
  ]
})
</script>

<template>
  <div class="card">
    <h2>{{ pickLanguage('Summary of steps 1–4|Ringkasan langkah 1–4') }}</h2>
    <dl class="wzs">
      <template
        v-for="[label, text] in rows"
        :key="label"
      >
        <dt>{{ label }}</dt>
        <dd>{{ text || pickLanguage('Not filled in yet|Belum diisi') }}</dd>
      </template>
    </dl>
  </div>
</template>
