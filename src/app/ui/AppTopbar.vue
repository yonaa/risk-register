<script setup lang="ts">
/**
 * Topbar: breadcrumb, search, interface mode (Simple / Complete), standard preset, glossary,
 * language, theme and work instruction toggle.
 * Simple mode hides the preset, glossary and data source selects.
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { AppButton } from '@/shared/ui'
import { useRiskStore, translate, treatmentTerm, pickLanguage, hasPermission, NAVIGATION, logAudit, setConfigChangeReason, interfaceMode, setInterfaceMode, isSimpleMode } from '@/entities/risk'

const props = defineProps<{
  pageName: string
  navPage: string
}>()

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const breadcrumb = computed(() => {
  const navGroup = NAVIGATION.find(([, navItems]) => navItems.some(([routeName]) => routeName === props.navPage))
  const pageTitle = props.pageName === 'treatment' ? treatmentTerm() : translate(props.pageName)

  return (navGroup ? translate(navGroup[0]) : '') + ' / ' + pageTitle
})

function setStandard(event: Event) {
  const standardSelect = event.target as HTMLSelectElement
  const standard = standardSelect.value

  if (!hasPermission('conf')) {
    standardSelect.value = registerState.value.std
    return
  }

  setConfigChangeReason('Preset ' + standard)
  registerState.value.std = standard
  logAudit('Preset', standard)
}
</script>

<template>
  <header>
    <span class="crumb min-w-0 truncate">{{ breadcrumb }}</span>
    <input
      v-model="viewState.search"
      type="search"
      class="min-w-[100px] flex-[0_1_220px]"
      :placeholder="translate('search')"
      aria-label="Search"
    >
    <select
      :value="interfaceMode"
      aria-label="Interface mode"
      @change="setInterfaceMode(($event.target as HTMLSelectElement).value as 'simple' | 'complete')"
    >
      <option value="simple">{{ pickLanguage('Simple|Sederhana') }}</option>
      <option value="complete">{{ pickLanguage('Complete|Lengkap') }}</option>
    </select>
    <select
      v-if="!isSimpleMode()"
      :value="registerState.std"
      aria-label="Standard"
      @change="setStandard"
    >
      <option value="iso">ISO 31000</option>
      <option value="five">{{ registerState.lang === 'id' ? '5 level' : '5 levels' }}</option>
    </select>
    <select
      v-if="!isSimpleMode()"
      v-model="registerState.gloss"
      aria-label="Glossary"
    >
      <option value="treatment">
        {{ registerState.lang === 'id' ? 'Istilah: Penanganan' : 'Term: Treatment' }}
      </option>
      <option value="mitigation">
        {{ registerState.lang === 'id' ? 'Istilah: Mitigasi' : 'Term: Mitigation' }}
      </option>
    </select>
    <select
      v-model="registerState.lang"
      aria-label="Language"
    >
      <option value="en">EN</option>
      <option value="id">ID</option>
    </select>
    <select
      v-model="registerState.mode"
      aria-label="Theme"
    >
      <option value="dark">{{ translate('dark') }}</option>
      <option value="light">{{ translate('light') }}</option>
    </select>
    <AppButton @click="viewState.workInstructionOpen = true">
      {{ translate('wi') }}
    </AppButton>
  </header>
</template>
