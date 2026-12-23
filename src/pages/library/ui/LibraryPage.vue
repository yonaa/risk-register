<script setup lang="ts">
/**
 * Risk library (configuration): the entity sector's objectives -> events -> causes, KRIs, controls and actions,
 * grouped by unit function. The risk form offers these picks, "For this unit" first. Read only in the POC.
 */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, functionName, RISK_LIBRARY, librarySector, categoryById, formatRupiahShort, openRisk } from '@/entities/risk'
import { Hint } from '@/shared/ui'
import { filterObjectives, functionCounts, risksFromEvent, sectorObjectives, unitsWithFunction } from '../model/library-page'

const route = useRoute()
const router = useRouter()
const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const functionFilter = ref(String(route.query.fn ?? ''))
const searchQuery = ref('')

watch(() => route.query.fn, (functionKey) => {
  functionFilter.value = String(functionKey ?? '')
})

function setFunctionFilter(functionKey: string) {
  router.replace({ path: '/library', query: functionKey ? { fn: functionKey } : {} })
}

const sectorName = computed(() => localize(RISK_LIBRARY[librarySector()]?.n))
const eventTotal = computed(() => sectorObjectives().reduce((total, [, objective]) => total + objective.ev.length, 0))
const visibleObjectives = computed(() => {
  registerState.value.lang // re-run on language switch (search matches the shown language)

  return filterObjectives(functionFilter.value, searchQuery.value)
})


function openUnitRegister(unitId: string) {
  viewState.value.filters.u = unitId
  router.push('/register')
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('library') }}</h1>
      <p class="sub">
        {{ sectorName }} · {{ sectorObjectives().length }} {{ pickLanguage('objectives|sasaran') }} · {{ eventTotal }} {{ pickLanguage('events|peristiwa') }}
      </p>
    </div>
  </div>
  <Hint hint-key="library">
    {{ pickLanguage('The sector comes from the company in Organisation, the function from each unit. In the risk form the library lists the objectives, events, causes, KRIs, controls and actions of the unit\'s function first.|Sektor diambil dari perusahaan di Organisasi, fungsi dari tiap unit. Di form risiko, pustaka menampilkan sasaran, peristiwa, penyebab, KRI, kontrol, dan aksi untuk fungsi unit itu lebih dulu.') }}
    <RouterLink to="/org">{{ translate('org') }}</RouterLink>
  </Hint>

  <div class="row mb-[14px]">
    <label class="f m-0">
      <span>{{ pickLanguage('Function|Fungsi') }}</span>
      <select
        :value="functionFilter"
        @change="setFunctionFilter(($event.target as HTMLSelectElement).value)"
      >
        <option value="">{{ translate('all') }} ({{ sectorObjectives().length }})</option>
        <option
          v-for="[functionKey, objectiveCount] in functionCounts()"
          :key="functionKey"
          :value="functionKey"
        >
          {{ functionName(functionKey) }} ({{ objectiveCount }})
        </option>
      </select>
    </label>
    <label class="f m-0">
      <span>{{ pickLanguage('Search objective, event or cause|Cari sasaran, peristiwa, atau penyebab') }}</span>
      <input
        v-model="searchQuery"
        type="search"
      >
    </label>
  </div>

  <p
    v-if="!visibleObjectives.length"
    class="mut"
  >
    {{ pickLanguage('No library entry matches.|Tidak ada entri pustaka yang cocok.') }}
  </p>

  <div class="grid">
    <section
      v-for="[objectiveIndex, objective] in visibleObjectives"
      :key="objectiveIndex"
      class="card lbo"
    >
      <div class="flex flex-wrap gap-[6px] items-center mb-[8px]">
        <button
          v-if="objective.f"
          class="pill cursor-pointer"
          @click="setFunctionFilter(objective.f)"
        >
          {{ functionName(objective.f) }}
        </button>
        <span
          v-if="objective.f"
          class="dim sm"
        >
          {{ pickLanguage('Units|Unit') }}:
          <template v-if="unitsWithFunction(objective.f).length">
            <a
              v-for="orgUnit in unitsWithFunction(objective.f)"
              :key="orgUnit.id"
              href="#"
              class="mr-[6px]"
              @click.prevent="openUnitRegister(orgUnit.id)"
            >{{ localize(orgUnit.n) }}</a>
          </template>
          <template v-else>—</template>
        </span>
      </div>
      <h2 class="!mb-[10px]">{{ localize(objective.n) }}</h2>
      <details
        v-for="(event, eventIndex) in objective.ev"
        :key="eventIndex"
        class="lbe"
      >
        <summary>
          <span class="flex-1">{{ localize(event.n) }}</span>
          <span class="pill">{{ localize(categoryById(event.cat)?.n) || event.cat }}</span>
          <button
            v-for="risk in risksFromEvent(objectiveIndex, eventIndex, event)"
            :key="risk.code"
            class="code bg-transparent border-0 cursor-pointer p-0"
            @click.prevent="openRisk(risk.code)"
          >
            {{ risk.code }}
          </button>
        </summary>
        <div class="grid g3 mt-[10px]">
          <div>
            <h3>{{ pickLanguage('Causes|Penyebab') }}</h3>
            <ol class="nl sm"><li v-for="(cause, causeIndex) in event.ca" :key="causeIndex">{{ localize(cause) }}</li></ol>
            <h3 class="mt-[10px]">{{ pickLanguage('Impact|Dampak') }}</h3>
            <p class="sm m-0">{{ localize(event.qi) }}</p>
          </div>
          <div>
            <h3>KRI</h3>
            <ol class="nl sm">
              <li v-for="(kri, kriIndex) in event.kx || [event.kri]" :key="kriIndex">
                {{ localize(kri.n) }} <span class="dim">· RA {{ kri.a ?? '—' }} · RT {{ kri.t }} {{ localize(kri.u) }}</span>
              </li>
            </ol>
            <h3 class="mt-[10px]">{{ pickLanguage('Controls|Kontrol') }}</h3>
            <ol class="nl sm">
              <li v-for="(control, controlIndex) in event.cx || [event.ct]" :key="controlIndex">
                {{ localize(control.n) }} <span class="dim">· {{ control.t }}</span>
              </li>
            </ol>
          </div>
          <div>
            <h3>{{ pickLanguage('Treatment actions|Aksi penanganan') }}</h3>
            <ol class="nl sm">
              <li v-for="(action, actionIndex) in event.acts" :key="actionIndex">
                {{ localize(action.n) }} <span class="dim nw">· {{ formatRupiahShort(action.c) }} · M{{ action.s }}–M{{ action.e }}</span>
              </li>
            </ol>
          </div>
        </div>
      </details>
    </section>
  </div>
</template>
