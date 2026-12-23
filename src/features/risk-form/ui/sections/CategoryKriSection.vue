<script setup lang="ts">
/** Step 3: category, sub-category and the risk indicators (kris[0] is the monitored KRI). */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, categoryById, libraryPool, applyLibraryPick, currentRisk, emptyKri } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { setRiskField } from '../../model/risk-form'
import LibPick from '../LibPick.vue'
import ListItemHeader from '../ListItemHeader.vue'
import KriEditor from './KriEditor.vue'

defineProps<{ inExcelForm?: boolean }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const category = computed(() => categoryById(risk.value.cat))

const kriLibraryItems = computed(() =>
  libraryPool(risk.value).flatMap(([objectiveIndex, eventIndex, libraryEvent]: any) =>
    (libraryEvent.kx || [libraryEvent.kri]).map((libraryKri: any, kriIndex: number) => {
      const direction = libraryKri.d === 'up' ? '> ' : '< '
      const threshold = libraryKri.t ? ' · ' + direction + libraryKri.t + ' ' + localize(libraryKri.u) : ''

      return [objectiveIndex + '.' + eventIndex + '.' + kriIndex, localize(libraryKri.n) + threshold]
    }),
  ),
)

function removeKri(kriIndex: number) {
  if (risk.value.kris.length > 1) {
    risk.value.kris.splice(kriIndex, 1)
    risk.value.kri = risk.value.kris[0]
  }
}
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">3 · </template>{{ translate('s3') }}
    </h2>

    <div class="row">
      <label class="f">
        <span>{{ translate('cat') }}</span>
        <select
          :value="risk.cat"
          @change="setRiskField(risk, 'cat', $event)"
        >
          <option
            v-for="riskCategory in registerState.cats"
            :key="riskCategory.id"
            :value="riskCategory.id"
          >
            {{ localize(riskCategory.n) }}
          </option>
        </select>
      </label>

      <label class="f">
        <span>{{ translate('subcat') }}</span>
        <select
          :value="risk.sub"
          @change="setRiskField(risk, 'sub', $event)"
        >
          <option
            v-for="subCategory in localize(category.sub).split(';')"
            :key="subCategory"
            :value="subCategory.trim()"
          >
            {{ subCategory.trim() }}
          </option>
        </select>
      </label>
    </div>

    <LibPick
      :items="kriLibraryItems"
      @pick="applyLibraryPick('k', $event, risk)"
    />

    <template
      v-for="(kri, kriIndex) in risk.kris"
      :key="kriIndex"
    >
      <ListItemHeader
        :removable="risk.kris.length > 1"
        @remove="removeKri(kriIndex)"
      >
        {{ pickLanguage('Risk indicator|Indikator risiko') }} {{ kriIndex + 1 }}
        <span
          v-if="!kriIndex"
          class="pill"
        >{{ pickLanguage('monitored|dipantau') }}</span>
      </ListItemHeader>
      <KriEditor :kri="kri" />
    </template>

    <AppButton @click="risk.kris.push(emptyKri())">
      {{ pickLanguage('+ Add indicator|+ Tambah indikator') }}
    </AppButton>
  </div>
</template>
