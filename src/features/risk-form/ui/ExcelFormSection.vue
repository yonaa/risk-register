<script setup lang="ts">
/** One coloured section of the one-popup layout; its fields follow the Risk Input sheet column group. */
import { pickLanguage } from '@/entities/risk'
import type { ExcelSectionDefinition } from '../model/excel-sections'
import RiskForm from './RiskForm.vue'
import RiskExtraFields from './RiskExtraFields.vue'
import InitialStatusFields from './InitialStatusFields.vue'

defineProps<{
  section: ExcelSectionDefinition
  sectionIndex: number
  risk: any
  canEdit: boolean
}>()
</script>

<template>
  <section
    :id="section.anchor"
    class="xs"
  >
    <h3 :style="{ background: section.background, color: section.color }">
      {{ sectionIndex + 1 }} · {{ pickLanguage(section.label) }}
    </h3>

    <div class="xsb">
      <template v-if="sectionIndex === 0">
        <RiskExtraFields
          :risk="risk"
          part="status"
        />
        <RiskForm
          :steps="[0, 1, 2, 3]"
          in-excel-form
        />
      </template>

      <template v-else-if="sectionIndex === 1">
        <RiskForm
          :steps="[4]"
          in-excel-form
        />
        <fieldset
          :disabled="!canEdit"
          class="contents"
        >
          <InitialStatusFields :risk="risk" />
        </fieldset>
      </template>

      <RiskExtraFields
        v-else-if="sectionIndex === 2"
        :risk="risk"
        part="owner"
      />

      <template v-else-if="sectionIndex === 3">
        <RiskForm
          :steps="[5, 6]"
          in-excel-form
        />
        <RiskExtraFields
          :risk="risk"
          part="done"
        />
      </template>

      <RiskForm
        v-else-if="sectionIndex === 4"
        :steps="[7]"
        in-excel-form
      />

      <RiskExtraFields
        v-else
        :risk="risk"
        part="review"
      />
    </div>
  </section>
</template>
