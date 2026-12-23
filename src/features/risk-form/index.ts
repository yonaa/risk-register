import { defineAsyncComponent } from 'vue'

export * from './model/register'
export * from './model/xlform'
export { default as RiskForm } from './ui/RiskForm.vue'
export { default as ResultPanel } from './ui/ResultPanel.vue'
export { default as LibPick } from './ui/LibPick.vue'

/** The dialogs start hidden, so they load lazily on first open. */
export const RegisterDialog = defineAsyncComponent(() => import('./ui/RegisterDialog.vue'))
export const RiskExcelDialog = defineAsyncComponent(() => import('./ui/RiskExcelDialog.vue'))
export const SimpleRiskDialog = defineAsyncComponent(() => import('./ui/SimpleRiskDialog.vue'))
