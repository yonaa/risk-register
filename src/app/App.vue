<script setup lang="ts">
/**
 * App shell: sidebar, topbar and the global layers
 * (toasts, reset dialog, copy fallback, register dialog, Excel risk popup, work instruction drawer).
 */
import { computed, defineAsyncComponent, onMounted, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, isNavHidden, logAudit, syncSharedConfig, isFormOnPage, isSimpleMode, interfaceMode } from '@/entities/risk'
import { AppDialog } from '@/shared/ui'
import { RegisterDialog, RiskExcelDialog } from '@/features/risk-form'
import AppSidebar from './ui/AppSidebar.vue'
import AppTopbar from './ui/AppTopbar.vue'

const WorkInstructionDrawer = defineAsyncComponent(() => import('./ui/WorkInstructionDrawer.vue'))
const ResetDemoDialog = defineAsyncComponent(() => import('./ui/ResetDemoDialog.vue'))

const LIST_PAGES = ['register', 'profile', 'residual', 'appetite', 'kri', 'treatment']

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const route = useRoute()
const router = useRouter()

const pageName = computed(() => String(route.name || 'dashboard'))
/** The Simple menu has no form entry: the form belongs to the risk list there. */
const navPage = computed(() => (
  pageName.value === 'detail' || (pageName.value === 'input' && isSimpleMode()) ? 'register' : pageName.value
))

watchEffect(() => {
  document.documentElement.lang = registerState.value.lang
  document.documentElement.dataset.mode = registerState.value.mode
  document.documentElement.dataset.ux = interfaceMode.value
})

/** Read-only roles never see risk input, except a risk opened from its own page (read only). */
watch(
  [pageName, () => registerState.value.actas, interfaceMode],
  () => {
    const isReadingRisk = isFormOnPage() && viewState.value.excelForm

    if (isNavHidden(pageName.value) && !isReadingRisk) {
      router.replace('/register')
    }
  },
  { immediate: true },
)

watch(pageName, () => {
  viewState.value.workInstructionOpen = false
})

/** Typing a search on a page without a list jumps to the register. */
watch(
  () => viewState.value.search,
  (searchText) => {
    if (!LIST_PAGES.includes(pageName.value) && searchText.length > 1) {
      router.push('/register')
    }
  },
)

onMounted(() => {
  if (!registerState.value.audit.length) {
    logAudit('Open app', '')
  }

  syncSharedConfig()
})
</script>

<template>
  <div class="app">
    <AppSidebar :nav-page="navPage" />

    <div>
      <AppTopbar
        :page-name="pageName"
        :nav-page="navPage"
      />
      <main>
        <RouterView :key="route.path" />
      </main>
    </div>
  </div>

  <RegisterDialog v-if="viewState.registerDraft" />
  <RiskExcelDialog v-if="viewState.excelForm && !isFormOnPage()" />
  <ResetDemoDialog v-if="viewState.resetOpen" />

  <AppDialog
    v-if="viewState.copyText"
    :title="translate('copyXl')"
    close-btn
    @close="viewState.copyText = ''"
  >
    <p class="alert w">
      {{ translate('copyFail') }}
    </p>
    <textarea
      class="min-h-[260px] text-[12px]"
      readonly
      :value="viewState.copyText"
    ></textarea>
  </AppDialog>

  <WorkInstructionDrawer v-if="viewState.workInstructionOpen" />

  <div
    v-for="toast in viewState.toasts"
    :key="toast.id"
    class="toast"
    role="status"
  >
    {{ toast.m }}
  </div>
</template>
