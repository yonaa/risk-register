<script setup lang="ts">
/** Worst KRI band per category per month, plus the composite average row. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, MONTHS, categoryById, kriRating, RatingChip } from '@/entities/risk'

const props = defineProps<{ risks: any[] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const monthNames = computed<string[]>(() => (MONTHS as any)[registerState.value.lang])

function worstBand(categoryRisks: any[], monthIndex: number) {
  const bandIndexes = categoryRisks
    .filter((risk) => risk.kv[monthIndex] != null)
    .map((risk) => kriRating(risk.kri, risk.kv[monthIndex]))

  return bandIndexes.length ? Math.max(...bandIndexes) : null
}

const trend = computed(() => {
  const monthCount = Math.max(0, ...props.risks.map((risk: any) => risk.kv.length))
  const monthIndexes = [...Array(monthCount).keys()]
  const categoryIds = [...new Set(props.risks.map((risk: any) => risk.cat))] as string[]

  const rows = categoryIds.map((categoryId) => {
    const categoryRisks = props.risks.filter((risk: any) => risk.cat === categoryId)

    return {
      name: localize(categoryById(categoryId).n),
      bands: monthIndexes.map((monthIndex) => worstBand(categoryRisks, monthIndex)),
    }
  })

  const composite = monthIndexes.map((monthIndex) => {
    const monthBands = rows
      .map((row) => row.bands[monthIndex])
      .filter((bandIndex) => bandIndex != null) as number[]

    if (!monthBands.length) {
      return null
    }

    return Math.round(monthBands.reduce((total, bandIndex) => total + bandIndex, 0) / monthBands.length)
  })

  return { monthIndexes, rows, composite }
})
</script>

<template>
  <div
    v-if="trend.monthIndexes.length"
    class="card mb-[12px]"
  >
    <h2>{{ translate('trend') }}</h2>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ translate('cat') }}</th>
            <th
              v-for="monthIndex in trend.monthIndexes"
              :key="monthIndex"
            >
              {{ monthNames[monthIndex] }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in trend.rows"
            :key="row.name"
          >
            <td>{{ row.name }}</td>
            <td
              v-for="(bandIndex, monthIndex) in row.bands"
              :key="monthIndex"
            >
              <RatingChip :band-index="bandIndex" />
            </td>
          </tr>
          <tr>
            <td><b>{{ translate('comp') }}</b></td>
            <td
              v-for="(bandIndex, monthIndex) in trend.composite"
              :key="monthIndex"
            >
              <RatingChip :band-index="bandIndex" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
