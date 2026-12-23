<script setup lang="ts">
/**
 * Excel-layout risk popup (viewState.excelForm): six coloured sections in Risk Input sheet order,
 * live result on the right. Esc / Cancel on a new risk asks before discarding it; on an existing
 * risk it just closes (edits autosave).
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, StatusBadge, translate, pickLanguage, hasPermission, currentUser, roleName, currentRisk } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import { closeExcelForm, discardExcelForm, saveExcelForm } from '../model/xlform'
import { EXCEL_SECTIONS } from '../model/excel-sections'
import ExcelFormSection from './ExcelFormSection.vue'
import ResultPanel from './ResultPanel.vue'
import DiscardBar from './DiscardBar.vue'
import FormErrors from './FormErrors.vue'

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const form = computed(() => viewState.value.excelForm)
const risk = computed(() => currentRisk())
const canEdit = computed(() => !!risk.value && hasPermission('risk', risk.value.code))
const canSubmit = computed(() => risk.value && (risk.value.st === 'Draft' || risk.value.st === 'Returned'))

const scrollBody = ref<HTMLElement>()
const errorBox = ref<InstanceType<typeof FormErrors>>()

function jumpToSection(anchor: string) {
  scrollBody.value?.querySelector('#' + anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function save(isSubmit: boolean) {
  if (!saveExcelForm(isSubmit)) {
    nextTick(() => errorBox.value?.$el?.scrollIntoView({ block: 'nearest' }))
  }
}

function handleKeydown(event: KeyboardEvent) {
  const currentForm = viewState.value.excelForm

  if (event.key !== 'Escape' || !currentForm) {
    return
  }

  event.preventDefault()

  if (currentForm.ask) {
    currentForm.ask = 0
  } else {
    closeExcelForm()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  nextTick(() => scrollBody.value?.focus())
})

onBeforeUnmount(() => document.removeEventListener('keydown', handleKeydown))

watch(risk, (openRisk) => {
  if (!openRisk) {
    viewState.value.excelForm = null
  }
})
</script>

<template>
  <Teleport to="body">
    <div class="scrim"></div>

    <div
      v-if="risk"
      class="modal xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="xlH"
    >
      <div class="xlh">
        <div class="flex items-center gap-[10px]">
          <h2
            id="xlH"
            class="m-0 flex-1"
          >
            {{ form.nw ? translate('addRisk') : pickLanguage('Edit risk|Ubah risiko') }} · {{ risk.code }}
            <StatusBadge :status="risk.st" />
          </h2>

          <AppButton
            size="small"
            :aria-label="translate('close')"
            @click="closeExcelForm()"
          >
            <Icon name="x" />
          </AppButton>
        </div>

        <nav class="xln">
          <a
            v-for="(section, sectionIndex) in EXCEL_SECTIONS"
            :key="section.anchor"
            href="javascript:void 0"
            :style="{ borderColor: section.background }"
            @click="jumpToSection(section.anchor)"
          >
            <i :style="{ background: section.background }"></i>{{ sectionIndex + 1 }} {{ pickLanguage(section.label) }}
          </a>
        </nav>

        <DiscardBar
          v-if="form.ask"
          class="mt-[8px] mx-0 mb-0"
          :message="pickLanguage('Discard this new risk? Everything in the form is removed.|Buang risiko baru ini? Semua isian di form dihapus.')"
          @keep="form.ask = 0"
          @discard="discardExcelForm()"
        />

        <FormErrors
          v-if="form.err"
          ref="errorBox"
          class="mt-[8px] mx-0 mb-0"
          :errors="form.err"
        />

        <div
          v-if="!canEdit"
          class="alert w mt-[8px] mx-0 mb-0"
        >
          <Icon name="lock" /> {{ translate('roView', { u: currentUser().n, r: roleName(currentUser().r) }) }}
        </div>
      </div>

      <div class="xlg">
        <div
          ref="scrollBody"
          class="xlb"
          tabindex="-1"
        >
          <ExcelFormSection
            v-for="(section, sectionIndex) in EXCEL_SECTIONS"
            :key="section.anchor"
            :section="section"
            :section-index="sectionIndex"
            :risk="risk"
            :can-edit="canEdit"
          />
        </div>

        <div class="xlr">
          <ResultPanel :risk="risk" />
        </div>
      </div>

      <div class="foot xlf">
        <span class="dim sm mr-auto">
          {{ form.nw ? pickLanguage('New draft: Cancel removes it.|Draf baru: Batal menghapusnya.') : translate('autosaved') }}
        </span>

        <AppButton @click="closeExcelForm()">
          {{ form.nw ? translate('cancel') : translate('close') }}
        </AppButton>

        <template v-if="canEdit">
          <AppButton @click="save(false)">
            <Icon name="save" />{{ translate('regSave') }}
          </AppButton>

          <AppButton
            v-if="canSubmit"
            variant="primary"
            @click="save(true)"
          >
            {{ translate('submit') }}
          </AppButton>
        </template>
      </div>
    </div>
  </Teleport>
</template>
