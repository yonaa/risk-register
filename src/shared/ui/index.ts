import { defineAsyncComponent } from 'vue'

export { AppButton, buttonVariants } from './button'
export { default as Icon } from './Icon.vue'
export { default as Hint } from './Hint.vue'
export { default as Bars } from './Bars.vue'
export { default as LimitChart } from './LimitChart.vue'
export { default as NumberedList } from './NumberedList.vue'

/** Dialogs only open on demand, so the dialog chunk loads lazily. */
export const AppDialog = defineAsyncComponent(() => import('./AppDialog.vue'))
