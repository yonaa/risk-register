<script setup lang="ts">
/** Consolidation tab: the company and every unit below it, with risk counts. */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRiskStore, localize, visibleRisks } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { pickLanguage, unitTypeLabel } from '../model/unit-types'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)
const router = useRouter()

const company = computed(() => registerState.value.org[0])

const units = computed(() => registerState.value.org
  .filter((orgUnit: any) => orgUnit.p)
  .map((orgUnit: any) => ({
    id: orgUnit.id,
    name: localize(orgUnit.n),
    type: orgUnit.t,
    riskCount: visibleRisks().filter((risk: any) => risk.u === orgUnit.id).length,
  })))

function openConsolidation() {
  viewState.value.holdingEntity = ''
  router.push('/holding')
}
</script>

<template>
  <div class="card tree">
    <ul class="!p-0">
      <li>
        <div class="nd">
          <span class="pill">{{ unitTypeLabel('company') }}</span>
          <b>{{ localize(company.n) }}</b>
          <span class="pill">{{ pickLanguage('Food distribution', 'Distribusi pangan') }}</span>
          <span class="ml-auto flex gap-[6px]">
            <AppButton
              size="small"
              @click="viewState.orgTab = ''"
            >
              {{ pickLanguage('Edit structure', 'Ubah struktur') }}
            </AppButton>
            <AppButton
              size="small"
              @click="openConsolidation()"
            >
              {{ pickLanguage('Consolidation dashboard', 'Dashboard konsolidasi') }} →
            </AppButton>
          </span>
        </div>
        <ul>
          <li
            v-for="orgUnit in units"
            :key="orgUnit.id"
          >
            <div class="nd">
              <span class="pill">{{ unitTypeLabel(orgUnit.type) || unitTypeLabel('department') }}</span>
              {{ orgUnit.name }}
              <span class="dim sm">{{ orgUnit.riskCount }} {{ pickLanguage('risks', 'risiko') }}</span>
            </div>
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
