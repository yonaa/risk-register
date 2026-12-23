/**
 * Simple / Complete interface mode, per browser (localStorage 'risk-register-ux'), Simple by default.
 * Simple mode hides and regroups only: same data, calculations and submit rules.
 */
import { ref } from 'vue'

const STORAGE_KEY = 'risk-register-ux'

function loadMode() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'complete' ? 'complete' : 'simple'
  } catch {
    return 'simple'
  }
}

export const interfaceMode = ref<'simple' | 'complete'>(loadMode())

export const isSimpleMode = () => interfaceMode.value === 'simple'

export function setInterfaceMode(mode: 'simple' | 'complete') {
  interfaceMode.value = mode

  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    /* private mode */
  }
}
