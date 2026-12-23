import { defineStore } from 'pinia'
import { registerState, viewState, replaceState, save } from '../model/risk.model'
import { createSeedState, seedRisks } from '../model/seed'
import { SHARED_CONFIG_KEYS, setConfigChangeReason, pushDatasetForEveryone, recheckSharedConfig } from '../model/config-sync'
import { logAudit } from '../model/audit'

/**
 * Risk register store. Owns the persisted register state and the view state.
 * `registerState` is persisted to localStorage (and its config part synced when hosted as a Claude artifact).
 */
export const useRiskStore = defineStore('risk', () => {
  function resetTo(nextState: Record<string, unknown>) {
    replaceState(nextState)
  }

  /** Reset risks to the demo; `includeConfig` also resets the shared config, otherwise it is kept. */
  function resetToDemo(includeConfig: boolean) {
    const previousState = JSON.parse(JSON.stringify(registerState))
    const keptViewSettings = { lang: previousState.lang, mode: previousState.mode, gloss: previousState.gloss, actas: previousState.actas }
    const demoState: any = createSeedState()
    demoState.risks = seedRisks()
    Object.assign(demoState, keptViewSettings)

    const datasetChanged = (previousState.ds || '') !== demoState.ds

    if (includeConfig) {
      setConfigChangeReason('Reset config to demo')
    } else if (!datasetChanged) {
      for (const configKey of SHARED_CONFIG_KEYS) {
        demoState[configKey] = previousState[configKey]
      }
    }

    replaceState(demoState)

    if (includeConfig && viewState.sharedConfigStale) {
      pushDatasetForEveryone()
    } else {
      recheckSharedConfig()
    }

    viewState.importPreview = null
    viewState.resetOpen = false
    logAudit('Reset demo', '')
  }

  /** Overwrite the shared config with this browser's Excel settings. */
  function applyDatasetForEveryone() {
    pushDatasetForEveryone()
    logAudit('Apply demo data for everyone', '')
  }

  return { registerState, viewState, resetTo, resetToDemo, applyDatasetForEveryone, save }
})
