/**
 * App state, one persisted object plus view state.
 * `registerState` is persisted to localStorage (key risk-register-v1); its config part is also synced to the shared db
 * when hosted as a Claude artifact. `viewState` is view state, not persisted.
 * Saved object keys (risks[].P, dm, u ...) are the persisted format and must not be renamed.
 */
import { reactive, watch } from 'vue'
import { createSeedState, seedRisks } from './seed'
import { pushSharedConfig } from './config-sync'
import { normalizeRisk } from './risk-lists'
import { recalculateRisk } from './impact-items'

const STORAGE_KEY = 'risk-register-v1'

function loadState(): any {
  try {
    const savedState = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')

    if (savedState && savedState.v === 1) {
      return migrateState(savedState)
    }
  } catch {
    /* private mode */
  }

  const seedState: any = createSeedState()
  seedState.risks = seedRisks()

  return seedState
}

/** Older saves: list format. */
function migrateState(savedState: any) {
  savedState.risks.forEach(normalizeRisk)

  return savedState
}

export const registerState: any = reactive(loadState())

/** Replace the whole state in place (reset to demo). */
export function replaceState(nextState: any) {
  for (const key of Object.keys(registerState)) {
    delete registerState[key]
  }

  Object.assign(registerState, nextState)
}

export const viewState: any = reactive({
  filters: { u: '', c: '', l: '', s: '' },
  search: '',
  editCode: null as string | null,
  step: 0,
  error: '',
  tab: 0,
  reportTab: 0,
  holdingEntity: '',
  importPreview: null,
  workInstructionOpen: false,
  registerDraft: null,
  resetOpen: false,
  copyText: '',
  /** Open risk form: nw new risk, no new objective id, ask discard question, err errors, st Simple wizard step, pk/ik/rk touched flags. */
  excelForm: null as null | { code: string; nw: 0 | 1; no: string | null; ask: 0 | 1; err: string[] | null; st?: number; pk?: 1; ik?: 1; rk?: 1 },
  orgTab: '',
  /** Shared config holds another dataset: show the "apply for all users" banner. */
  sharedConfigStale: false,
  toasts: [] as { id: string; m: string }[],
  sharedAudit: [] as any[],
})

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registerState))
  } catch {
    /* quota/private */
  }

  pushSharedConfig()
}

/** Derived fields (rp, rrp, fin level, P, rP, minimum rI) follow the form inputs before every render. */
const recalculateAll = () => registerState.risks.forEach(recalculateRisk)

recalculateAll()
watch(registerState, recalculateAll, { deep: true, flush: 'pre' })
watch(registerState, save, { deep: true, flush: 'post' })
