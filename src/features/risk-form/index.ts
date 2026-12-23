import { defineAsyncComponent } from 'vue'

export * from './model/register'
export * from './model/xlform'
export { default as RiskForm } from './ui/RiskForm.vue'
export { default as ResultPanel } from './ui/ResultPanel.vue'
export { default as LibPick } from './ui/LibPick.vue'

export { SIMPLE_STEPS } from './model/simple-wizard'
export { default as RiskExtraFields } from './ui/RiskExtraFields.vue'
export { default as InitialStatusFields } from './ui/InitialStatusFields.vue'
export { default as SimpleForm } from './ui/SimpleForm.vue'
export { default as FormErrors } from './ui/FormErrors.vue'
export { default as DiscardBar } from './ui/DiscardBar.vue'

/** The dialogs start hidden, so they load lazily on first open. */
export const RegisterDialog = defineAsyncComponent(() => import('./ui/RegisterDialog.vue'))
export const RiskExcelDialog = defineAsyncComponent(() => import('./ui/RiskExcelDialog.vue'))
