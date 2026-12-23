/**
 * Shared config (db doc config/main): same for every user. Risks, objectives and view settings stay per browser.
 * Uses the Claude artifact db (window.claude); outside an artifact this is a no-op and config stays local.
 * Backend team: replace with GET/PUT /config + an audit endpoint.
 */
import { registerState, viewState } from './risk.model'
import { translate } from './localization'
import { currentUser } from './lookups'
import { toast } from './audit'

export const SHARED_CONFIG_KEYS = ['ds', 'catSet', 'org', 'cats', 'pc', 'dims', 'ctrls', 'users', 'revenue', 'btrPct', 'fx', 'std']

const sharedConfigJson = (state: any) => JSON.stringify(
  Object.fromEntries(SHARED_CONFIG_KEYS.map((configKey) => [configKey, state[configKey]])),
)

let sharedDatabase: any = null
let lastSyncedConfig: string | null = null
let pushQueue: Promise<any> = Promise.resolve()
let configChangeReason = ''
/** Shared db that still holds another dataset's config: not applied, not overwritten. */
let staleDatabase: any = null
let lastSharedConfig: any = null

/** Reason written to the shared audit log with the next config push. */
export const setConfigChangeReason = (reason: string) => {
  configChangeReason = reason
}

/** Push the shared config part when it changed since the last sync. */
export function pushSharedConfig() {
  if (!sharedDatabase || lastSyncedConfig == null) {
    return
  }

  const configJson = sharedConfigJson(registerState)

  if (configJson === lastSyncedConfig) {
    return
  }

  const previousConfig = JSON.parse(lastSyncedConfig)
  const changedKeys = SHARED_CONFIG_KEYS.filter(
    (configKey) => JSON.stringify(previousConfig[configKey]) !== JSON.stringify(registerState[configKey]),
  )
  lastSyncedConfig = configJson

  const changedBy = currentUser().n
  const changedAt = Date.now()
  const reason = configChangeReason || 'Config change'
  configChangeReason = ''

  // ponytail: last write wins on one doc; fine for a few config editors, split per key if edits collide
  pushQueue = pushQueue
    .then(() => sharedDatabase.doc('config/main').set({ ...JSON.parse(configJson), by: changedBy, at: changedAt }))
    .then(() => sharedDatabase.doc('audit/' + crypto.randomUUID()).set({ at: changedAt, u: changedBy, a: reason, d: changedKeys.join(', ') }))
    .then(() => toast(translate('cfgAll')), () => toast(translate('cfgFail')))
}

/** Apply the shared config unless it belongs to another dataset; then this browser keeps its own config locally. */
function applySharedConfig(database: any) {
  if ((lastSharedConfig.ds || '') !== (registerState.ds || '')) {
    staleDatabase = database
    sharedDatabase = null
    viewState.sharedConfigStale = true
    return
  }

  staleDatabase = null
  viewState.sharedConfigStale = false

  for (const configKey of SHARED_CONFIG_KEYS) {
    if (configKey in lastSharedConfig) {
      registerState[configKey] = JSON.parse(JSON.stringify(lastSharedConfig[configKey]))
    }
  }

  lastSyncedConfig = sharedConfigJson(registerState)
  sharedDatabase = database
}

/** "Apply for all users": overwrite the stale shared config with this browser's (Excel) config. */
export function pushDatasetForEveryone() {
  if (!staleDatabase) {
    return
  }

  sharedDatabase = staleDatabase
  staleDatabase = null
  viewState.sharedConfigStale = false
  lastSyncedConfig = '{}'
  configChangeReason = 'Apply demo data settings'
  pushSharedConfig()
}

/** After a reset to another dataset: re-check the shared config against it. */
export function recheckSharedConfig() {
  const database = sharedDatabase || staleDatabase

  if (database && lastSharedConfig) {
    applySharedConfig(database)
  }
}

/** Subscribe to the shared config and audit log. */
export async function syncSharedConfig() {
  const claudeHost = (window as any).claude
  const database = claudeHost && claudeHost.use ? await claudeHost.use('db').catch(() => null) : null

  if (!database) {
    return
  }

  database.doc('config/main').onSnapshot((snapshot: any) => {
    if (!snapshot.exists) {
      if (!snapshot.metadata?.fromCache && lastSyncedConfig == null) {
        sharedDatabase = database
        lastSyncedConfig = sharedConfigJson(registerState)
      }

      return
    }

    lastSharedConfig = snapshot.data()
    applySharedConfig(database)
  }, () => toast(translate('cfgLocal')))

  database.collection('audit').orderBy('at', 'desc').limit(150).onSnapshot((query: any) => {
    viewState.sharedAudit = query.docs.map((auditDoc: any) => auditDoc.data())
  }, () => {})
}
