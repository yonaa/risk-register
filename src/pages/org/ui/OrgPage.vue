<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, logAudit } from '@/entities/risk'
import { AppButton, AppDialog, Hint } from '@/shared/ui'
import { NEXT_UNIT_TYPE, pickLanguage, unitTypeLabel } from '../model/unit-types'
import OrgNode from './OrgNode.vue'

const HoldingTree = defineAsyncComponent(() => import('./HoldingTree.vue'))

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

/** 'add' targets the parent unit, 'rename' the unit itself. */
const activeDialog = ref<{ kind: 'add' | 'rename'; orgUnit: any; name: string; code: string } | null>(null)

const rootUnits = computed(() => registerState.value.org.filter((orgUnit: any) => !orgUnit.p))

function openAddDialog(parentUnit: any) {
  activeDialog.value = { kind: 'add', orgUnit: parentUnit, name: '', code: '' }
}

function openRenameDialog(orgUnit: any) {
  activeDialog.value = { kind: 'rename', orgUnit, name: localize(orgUnit.n), code: '' }
}

function closeDialog() {
  activeDialog.value = null
}

function confirmAddUnit() {
  const dialog = activeDialog.value!
  const parentUnit = dialog.orgUnit
  const unitName = dialog.name.trim()

  if (!unitName) {
    return
  }

  let unitId = (dialog.code || unitName).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'U'

  while (registerState.value.org.some((orgUnit: any) => orgUnit.id === unitId)) {
    unitId += 'X'
  }

  registerState.value.org.push({ id: unitId, p: parentUnit.id, t: NEXT_UNIT_TYPE[parentUnit.t], n: unitName })
  logAudit('Add unit', unitName)
  closeDialog()
}

function confirmRenameUnit() {
  const dialog = activeDialog.value!
  const unitName = dialog.name.trim()

  if (unitName) {
    dialog.orgUnit.n = unitName
    logAudit('Rename unit', unitName)
  }

  closeDialog()
}

function deleteUnit(orgUnit: any) {
  registerState.value.org = registerState.value.org.filter(
    (existingUnit: any) => existingUnit.id !== orgUnit.id,
  )
  logAudit('Delete unit', orgUnit.id)
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('org') }}</h1>
      <p class="sub">
        {{ viewState.orgTab === 'hold'
          ? pickLanguage('Consolidation view: the company and every unit below it, with risk counts. Criteria, categories and appetite are set at company level.', 'Tampilan konsolidasi: perusahaan dan semua unit kerja di bawahnya, beserta jumlah risiko. Kriteria, kategori, dan selera risiko ditetapkan di level perusahaan.')
          : translate('orgSub') }}
      </p>
    </div>
  </div>
  <div class="tabs">
    <button
      :class="{ on: viewState.orgTab !== 'hold' }"
      @click="viewState.orgTab = ''"
    >
      {{ pickLanguage('This entity', 'Entitas ini') }} · {{ localize(registerState.org[0].n) }}
    </button>
    <button
      :class="{ on: viewState.orgTab === 'hold' }"
      @click="viewState.orgTab = 'hold'"
    >
      {{ pickLanguage('Consolidation view', 'Tampilan konsolidasi') }}
    </button>
  </div>
  <HoldingTree v-if="viewState.orgTab === 'hold'" />
  <template v-else>
    <Hint hint-key="org">
      {{ registerState.lang === 'id'
        ? 'Langkah pertama setup: struktur organisasi sampai seksi. Unit yang sudah punya risiko tidak bisa dihapus.'
        : 'First setup step: organisation structure down to section. Units that hold risks cannot be deleted.' }}
    </Hint>
    <div class="card tree">
      <ul class="!p-0">
        <OrgNode
          v-for="orgUnit in rootUnits"
          :key="orgUnit.id"
          :org-unit="orgUnit"
          @add-child="openAddDialog"
          @rename="openRenameDialog"
          @delete="deleteUnit"
        />
      </ul>
    </div>
  </template>

  <AppDialog
    v-if="activeDialog && activeDialog.kind === 'add'"
    :title="'+ ' + unitTypeLabel(NEXT_UNIT_TYPE[activeDialog.orgUnit.t]) + ' · ' + localize(activeDialog.orgUnit.n)"
    @close="closeDialog"
  >
    <label class="f">
      <span>{{ translate('name') }}</span>
      <input v-model="activeDialog.name">
    </label>
    <label class="f">
      <span>{{ translate('code') }} (2–4 {{ registerState.lang === 'id' ? 'huruf' : 'letters' }})</span>
      <input
        v-model="activeDialog.code"
        maxlength="4"
      >
    </label>
    <div class="foot">
      <AppButton @click="closeDialog">{{ translate('cancel') }}</AppButton>
      <AppButton
        variant="primary"
        @click="confirmAddUnit"
      >
        {{ translate('save') }}
      </AppButton>
    </div>
  </AppDialog>
  <AppDialog
    v-if="activeDialog && activeDialog.kind === 'rename'"
    :title="translate('rename')"
    @close="closeDialog"
  >
    <label class="f">
      <span>{{ translate('name') }}</span>
      <input v-model="activeDialog.name">
    </label>
    <div class="foot">
      <AppButton @click="closeDialog">{{ translate('cancel') }}</AppButton>
      <AppButton
        variant="primary"
        @click="confirmRenameUnit"
      >
        {{ translate('save') }}
      </AppButton>
    </div>
  </AppDialog>
</template>
