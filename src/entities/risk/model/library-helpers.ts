import { RISK_LIBRARY } from './library'
import { createAction } from './seed'
import { registerState } from './risk.model'
import { localize } from './localization'
import { objectiveById, unitById } from './lookups'
import { logAudit } from './audit'

/** Sector of this entity in the risk library: the company's sector field (Organisation setup), else food distribution. */
export const librarySector = () => {
  const company = registerState.org.find((orgUnit: any) => !orgUnit.p)

  return company && RISK_LIBRARY[company.sec] ? company.sec : 'food'
}

/** Sectors the library holds: [key, bilingual name]. */
export const librarySectors = () => Object.entries(RISK_LIBRARY).map(([sectorKey, sector]: [string, any]) => [sectorKey, sector.n])

// ponytail: function guessed from the unit name (en+id) up the org tree unless the unit has an explicit fn (Organisation setup)
export const UNIT_FUNCTIONS: [string, RegExp, string][] = [
  ['proj', /project|proyek|pmo/i, 'Projects|Proyek'],
  ['plan', /planning|perencanaan|evaluat|strateg/i, 'Planning & performance|Perencanaan & kinerja'],
  ['it', /\bIT\b|\bTI\b|informa|system|sistem|digital|network|jaringan/i, 'IT & systems|TI & sistem'],
  ['fin', /financ|keuangan|treasury|perbendaharaan|account|akuntansi|tax|pajak/i, 'Finance & treasury|Keuangan & perbendaharaan'],
  ['hr', /human|sdm|people|personalia|talent/i, 'Human capital|Sumber daya manusia'],
  ['prc', /procure|pengadaan|supply chain|rantai pasok|logisti/i, 'Procurement & supply chain|Pengadaan & rantai pasok'],
  ['lgl', /legal|hukum|complian|kepatuhan|permit|perizinan/i, 'Legal & compliance|Hukum & kepatuhan'],
  ['hse', /hse|safety|keselamatan|k3|environment|lingkungan/i, 'Safety & quality|Keselamatan & mutu'],
  ['ops', /operat|operasi|warehous|gudang|deliver|pengiriman|transport|maintenance|pemeliharaan/i, 'Warehouse & delivery|Gudang & pengiriman'],
  ['com', /commercial|komersial|market|pemasaran|sales|penjualan/i, 'Commercial|Komersial'],
]

/** Function key of a unit: its own fn field, else a name match on it or the closest parent. */
export const unitFunction = (unitId: string) => {
  let orgUnit = unitById(unitId)

  while (orgUnit) {
    if (orgUnit.fn) {
      return orgUnit.fn
    }

    const searchableName = typeof orgUnit.n === 'object' ? orgUnit.n.en + ' ' + orgUnit.n.id : orgUnit.n
    const unitFunctionEntry = UNIT_FUNCTIONS.find((entry) => entry[1].test(searchableName))

    if (unitFunctionEntry) {
      return unitFunctionEntry[0]
    }

    orgUnit = unitById(orgUnit.p)
  }

  return null
}

export const functionName = (functionKey: string) => {
  const unitFunctionEntry = UNIT_FUNCTIONS.find((entry) => entry[0] === functionKey)

  return unitFunctionEntry ? unitFunctionEntry[2].split('|')[registerState.lang === 'id' ? 1 : 0] : ''
}

/** Sort library items "for this unit" first and append a group label as the last element. */
export const groupLibraryItems = (risk: any, items: any[], functionOf: (item: any) => string) => {
  const riskUnitFunction = unitFunction(risk.u)

  const groupLabel = (functionKey: string) => {
    if (functionKey === riskUnitFunction) {
      return (registerState.lang === 'id' ? 'Untuk unit ini: ' : 'For this unit: ') + functionName(functionKey)
    }

    return functionName(functionKey) || '—'
  }

  return [...items]
    .sort((first, second) => (+(functionOf(second) === riskUnitFunction)) - (+(functionOf(first) === riskUnitFunction)))
    .map((item) => [...item, groupLabel(functionOf(item))])
}

const sectorLibrary = () => (RISK_LIBRARY as any)[librarySector()]

/** Library objective the risk was picked from, if any. */
export const libraryObjective = (risk: any) => {
  if (risk.lib && risk.lib.s === librarySector() && risk.lib.o != null) {
    return sectorLibrary().o[risk.lib.o]
  }

  return null
}

/** Library event the risk was picked from, if any. */
export const libraryEvent = (risk: any) => {
  const objective = libraryObjective(risk)

  return objective && risk.lib.e != null ? objective.ev[risk.lib.e] : null
}

/** [objective index, event index, event] for the picked objective, or every event in the sector. */
export const libraryEvents = (risk: any): any[] => {
  const objective = libraryObjective(risk)

  if (objective) {
    return objective.ev.map((event: any, eventIndex: number) => [risk.lib.o, eventIndex, event])
  }

  return sectorLibrary().o.flatMap((sectorObjective: any, objectiveIndex: number) => (
    sectorObjective.ev.map((event: any, eventIndex: number) => [objectiveIndex, eventIndex, event])
  ))
}

/** Events to pick causes/KRIs/controls/actions from: the picked event only, or all candidate events. */
export const libraryPool = (risk: any) => {
  const event = libraryEvent(risk)

  return event ? [[risk.lib.o, risk.lib.e, event]] : libraryEvents(risk)
}

function applyObjectivePick(risk: any, libraryObjectiveEntry: any) {
  const currentObjective = objectiveById(risk.o)
  const isSharedObjective = registerState.risks.some((other: any) => other !== risk && other.o === risk.o)

  if (currentObjective && !isSharedObjective) {
    currentObjective.n = { ...libraryObjectiveEntry.n }
    return
  }

  let objective = registerState.objs.find(
    (candidate: any) => candidate.u === risk.u && localize(candidate.n) === localize(libraryObjectiveEntry.n),
  )

  if (!objective) {
    objective = { id: crypto.randomUUID(), u: risk.u, n: { ...libraryObjectiveEntry.n } }
    registerState.objs.push(objective)
  }

  risk.o = objective.id
}

/** Fill the first empty item of a list, else append. */
function fillOrAppend(list: any[], isEmpty: (item: any) => boolean, item: any) {
  const emptyIndex = list.findIndex(isEmpty)

  if (emptyIndex >= 0) {
    list[emptyIndex] = item
  } else {
    list.push(item)
  }
}

function applyControlPick(risk: any, libraryControl: any) {
  let control = registerState.ctrls.find((candidate: any) => localize(candidate.n) === localize(libraryControl.n))

  if (!control) {
    let controlNumber = registerState.ctrls.length + 1

    while (registerState.ctrls.some((candidate: any) => candidate.id === 'C' + controlNumber)) {
      controlNumber++
    }

    control = { id: 'C' + controlNumber, n: { ...libraryControl.n }, t: libraryControl.t, e: 'Adequate' }
    registerState.ctrls.push(control)
  }

  if (!risk.ctrls.includes(control.id)) {
    risk.ctrls.push(control.id)
  }
}

function applyActionPick(risk: any, libraryAction: any) {
  const plannedMonths = Array.from(
    { length: 12 },
    (_, monthIndex) => monthIndex + 1 >= libraryAction.s && monthIndex + 1 <= libraryAction.e ? 1 : 0,
  )

  risk.acts.push(createAction(
    { ...libraryAction.n },
    risk.owner || '',
    libraryAction.c,
    libraryAction.s,
    libraryAction.e,
    plannedMonths,
    Array(12).fill(0),
  ))
}

/**
 * Apply a library pick to a risk (wizard).
 * kind: o objective, e event, c cause, k KRI, ct control, a action. path: "objective.event.item" indexes.
 */
export function applyLibraryPick(kind: string, path: string, risk: any) {
  const sector = librarySector()
  const [objectiveIndex, eventIndex, itemIndex] = path.split('.').map(Number)
  const libraryObjectiveEntry = sectorLibrary().o[objectiveIndex]
  const event = libraryObjectiveEntry && libraryObjectiveEntry.ev[eventIndex]

  if (kind === 'o') {
    risk.lib = { s: sector, o: objectiveIndex }
    applyObjectivePick(risk, libraryObjectiveEntry)
  } else if (kind === 'e') {
    risk.lib = { s: sector, o: objectiveIndex, e: eventIndex }
    risk.ev = { ...event.n }
    risk.qi = { ...event.qi }
    risk.cat = event.cat
  } else if (kind === 'c') {
    fillOrAppend(risk.ca, (cause) => !String(localize(cause)).trim(), { ...event.ca[itemIndex] })
  } else if (kind === 'k') {
    const libraryKri = (event.kx || [event.kri])[itemIndex || 0]
    const kri = { n: { ...libraryKri.n }, t: libraryKri.t, u: { ...libraryKri.u }, d: libraryKri.d }
    fillOrAppend(risk.kris, (candidate) => !localize(candidate.n).trim(), kri)
    risk.kri = risk.kris[0]
  } else if (kind === 'ct') {
    applyControlPick(risk, (event.cx || [event.ct])[itemIndex || 0])
  } else if (kind === 'a') {
    applyActionPick(risk, event.acts[itemIndex])
  }

  logAudit('Library ' + kind, risk.code + ' ← ' + sector + ' ' + path)
}
