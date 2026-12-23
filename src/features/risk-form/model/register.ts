/**
 * Register popup: identification only (unit, objective, event, cause, category, owner).
 * Saving creates a Draft; Assess (the wizard) then does steps 3-8. State lives in viewState.registerDraft.
 */
import { registerState, viewState, translate, localize, causeList, RISK_LIBRARY, librarySector, unitFunction, unitById, riskUnits, currentUser, isInScope, hasPermission, toast, unitCodePrefix, logAudit, createRisk } from '@/entities/risk'
import { router } from '@/shared/lib'

export const NEGATION_PATTERN = /^(gagal|kegagalan|tidak tercapai|tidak mencapai|belum tercapai|fail|failure to|failed to|not achiev|unable to achieve|target .*(tidak|not) (tercapai|met|achieved))/i

/** Event text that is just the objective negated ("failed to achieve …"). */
export function isNegatedObjective(eventText: any) {
  const text = String(eventText || '').trim()

  return NEGATION_PATTERN.test(text) || /gagal mencapai|fail(ed|s)? to (achieve|reach|meet)/i.test(text)
}

export function registerUnits() {
  return riskUnits().filter(
    (unit: any) => currentUser().r === 'rm' || isInScope(currentUser(), { u: unit.id }),
  )
}

const DIRTY_CHECK_FIELDS = ['obj', 'ev', 'ca', 'owner', 'pos']

function draftSnapshot(draft: any) {
  return JSON.stringify(DIRTY_CHECK_FIELDS.map((field) => (field === 'ca' ? causeList(draft) : localize(draft[field]))))
}

export const isRegisterDirty = (draft: any) => draftSnapshot(draft) !== draft.pf

const libraryObjectives = () => (RISK_LIBRARY as any)[librarySector()].o

/** Empty draft for the current user's own unit (or the first unit they may register for). */
export function createRegisterDraft(): any {
  const units = registerUnits()
  const ownUnit = units.find((unit: any) => unit.id === currentUser().s)

  return {
    u: (ownUnit || units[0] || riskUnits()[0]).id,
    obj: '',
    ev: '',
    ca: [''],
    qi: '',
    cat: 'ops',
    owner: '',
    pos: '',
    lib: { s: librarySector() },
  }
}

/** First free "<unit prefix>-NN" code. */
export function nextRiskCode(unitId: string) {
  const prefix = unitCodePrefix(unitId)
  const codeFor = (number: number) => prefix + '-' + String(number).padStart(2, '0')
  let number = 1

  while (registerState.risks.some((risk: any) => risk.code === codeFor(number))) {
    number++
  }

  return codeFor(number)
}

/** The unit's objective with this text, created when missing. */
export function findOrCreateObjective(unitId: string, objectiveText: any) {
  const wantedText = localize(objectiveText).trim()
  const existing = registerState.objs.find(
    (objective: any) => objective.u === unitId && localize(objective.n).trim() === wantedText,
  )

  if (existing) {
    return { objective: existing, isNew: false }
  }

  const objective = { id: crypto.randomUUID(), u: unitId, n: objectiveText }
  registerState.objs.push(objective)

  return { objective, isNew: true }
}

// ponytail: demo prefill = first library objective/event/cause for the unit's function; drop when real users register
export function prefillRegister(draft: any) {
  const objectives = libraryObjectives()
  const unitFunctionName = unitFunction(draft.u)
  const unitTitle = localize(unitById(draft.u)?.n)
  const matchingIndexes = objectives
    .map((_: any, objectiveIndex: number) => objectiveIndex)
    .filter((objectiveIndex: number) => objectives[objectiveIndex].f === unitFunctionName)
  const unitIndex = riskUnits().findIndex((unit: any) => unit.id === draft.u)
  const objectiveIndex = matchingIndexes.length
    ? matchingIndexes[unitIndex % matchingIndexes.length]
    : unitIndex % objectives.length
  const unitRiskCount = registerState.risks.filter((risk: any) => risk.u === draft.u).length
  const eventIndex = unitRiskCount % objectives[objectiveIndex].ev.length

  applyRegisterLibraryPick('o', String(objectiveIndex))
  applyRegisterLibraryPick('e', objectiveIndex + '.' + eventIndex)
  applyRegisterLibraryPick('c', objectiveIndex + '.' + eventIndex + '.0')

  const headOfUnit = (registerState.lang === 'id' ? 'Kepala ' : 'Head of ') + unitTitle
  const isOwnerRole = currentUser().r === 'champ' || currentUser().r === 'owner'

  draft.owner = isOwnerRole ? currentUser().n : headOfUnit
  draft.pos = headOfUnit
  draft.pf = draftSnapshot(draft)
}

export function openRegister() {
  if (!hasPermission('new')) {
    toast(translate('noPerm'))
    return
  }

  viewState.registerDraft = { ...createRegisterDraft(), err: null, ask: false }
  prefillRegister(viewState.registerDraft)
}

/** Library pick inside the popup. kind: 'o' objective, 'e' event, 'c' cause; path "objective.event.cause". */
export function applyRegisterLibraryPick(kind: string, path: string) {
  const draft = viewState.registerDraft
  const objectives = libraryObjectives()
  const [objectiveIndex, eventIndex, causeIndex] = path.split('.').map(Number)
  const libraryEvent = objectives[objectiveIndex] && objectives[objectiveIndex].ev[eventIndex]

  if (kind === 'o') {
    draft.lib = { s: librarySector(), o: objectiveIndex }
    draft.obj = { ...objectives[objectiveIndex].n }
  } else if (kind === 'e') {
    draft.lib = { s: librarySector(), o: objectiveIndex, e: eventIndex }
    draft.ev = { ...libraryEvent.n }
    draft.qi = { ...libraryEvent.qi }
    draft.cat = libraryEvent.cat
  } else if (kind === 'c') {
    const emptyIndex = draft.ca.findIndex((cause: any) => !String(localize(cause)).trim())
    const cause = { ...libraryEvent.ca[causeIndex] }

    if (emptyIndex >= 0) {
      draft.ca[emptyIndex] = cause
    } else {
      draft.ca.push(cause)
    }
  }
}

/** Close; with unsaved changes the first call only asks (in-dialog "Discard?" bar). */
export function closeRegister(force?: boolean) {
  const draft = viewState.registerDraft

  if (!draft) {
    return
  }

  if (!force && isRegisterDirty(draft) && !draft.ask) {
    draft.ask = true
    return
  }

  viewState.registerDraft = null
}

/** Required-field message, e.g. "Event: required". */
export const requiredMessage = (labelKey: string) => translate(labelKey) + ': ' + translate('regReq').toLowerCase()

export function saveRegister() {
  const draft = viewState.registerDraft
  const errors: string[] = []
  const requiredFields = [['obj', 'objective'], ['ev', 'event'], ['ca', 'cause'], ['owner', 'owner']]

  for (const [field, labelKey] of requiredFields) {
    const isMissing = field === 'ca' ? !causeList(draft).length : !localize(draft[field]).trim()

    if (isMissing) {
      errors.push(requiredMessage(labelKey))
    }
  }

  const objectiveText = localize(draft.obj)

  if (objectiveText.trim() && !/\d/.test(objectiveText)) {
    errors.push(translate('measurable'))
  }

  // a negated event is only a soft hint now (the popup shows negHint); it no longer blocks saving

  if (errors.length) {
    draft.err = errors
    draft.ask = false
    return
  }

  const code = nextRiskCode(draft.u)
  const { objective } = findOrCreateObjective(draft.u, draft.obj)
  const emptyKri = { n: '', t: 0, u: '', d: 'up' }
  const causes = draft.ca.filter((cause: any) => String(localize(cause)).trim())
  const risk: any = createRisk(code, draft.u, objective.id, 'Threat', draft.cat, draft.ev, causes, draft.qi, emptyKri, registerState.ctrls[0].id, 1, { fin: 1 }, 5, 0.6e9, 1, 1, 5, 0.6e9, 1, 'Draft', [], [0, 0, 0, 0, 0, 0])

  risk.owner = localize(draft.owner).trim()
  risk.pos = draft.pos

  if (draft.lib.o != null) {
    risk.lib = draft.lib
  }

  registerState.risks.push(risk)
  logAudit('Register risk', code)
  viewState.registerDraft = null
  toast(code + ' ' + translate('regDone'))
  router.push('/detail/' + encodeURIComponent(code))
}
