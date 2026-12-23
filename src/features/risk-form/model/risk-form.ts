import {
  registerState,
  viewState,
  PROBABILITY_RANGES,
  probabilityLevel,
  probabilityMidpoint,
  logAudit,
  RISK_LIBRARY,
  librarySector,
} from '@/entities/risk'

/** Objectives of the current sector's risk library. */
export const sectorLibraryObjectives = () => (RISK_LIBRARY as any)[librarySector()].o

/** Probability range label of a level index (0-based), e.g. "10–30%". */
export function probabilityRangeLabel(levelIndex: number) {
  if (!levelIndex) {
    return '≤ 10%'
  }

  return PROBABILITY_RANGES[levelIndex][0] - 1 + '–' + PROBABILITY_RANGES[levelIndex][1] + '%'
}

export const inputValue = (event: Event) => (event.target as HTMLInputElement).value

function createObjective(unitId: string) {
  const objective = { id: crypto.randomUUID(), u: unitId, n: '' }
  registerState.objs.push(objective)

  return objective.id
}

/** Writes one field of the risk; changing the unit also moves the risk to an objective of that unit. */
export function setRiskField(risk: any, field: string, event: Event) {
  const value = inputValue(event)

  if (field === 'o' && value === '_new') {
    risk.o = createObjective(risk.u)
  } else {
    risk[field] = value

    if (field === 'u') {
      const unitObjective = registerState.objs.find((objective: any) => objective.u === value)
      risk.o = unitObjective ? unitObjective.id : createObjective(value)
    }
  }

  logAudit('Edit ' + field, risk.code)
}

/**
 * Marks what a new risk's form has been given: pk probability, ik impact, rk residual.
 * Until both pk and ik are set, the form matrix stays empty with a hint.
 */
export function markFormTouched(flag: 'pk' | 'ik' | 'rk') {
  if (viewState.excelForm) {
    viewState.excelForm[flag] = 1
  }
}

/** P% input (0-100); the probability level follows it (recalculateRisk). Rp comes from the impact items. */
export function setProbabilityPercent(risk: any, field: 'pp' | 'rpp', event: Event) {
  const percent = Math.max(0, Math.min(100, +inputValue(event) || 0))
  risk[field] = percent
  viewState.error = ''
  logAudit('Edit ' + field, risk.code + ' = ' + percent)
}

/** Picking a probability level moves P% to the level midpoint when the old % no longer fits. */
export function setProbabilityLevel(risk: any, field: 'pp' | 'rpp', level: number) {
  if (probabilityLevel(risk[field]) !== level) {
    risk[field] = probabilityMidpoint(level)
  }

  viewState.error = ''
}

/** Edit one field of a gross impact item (list 'fi' inherent / 'rfi' residual); amounts are never negative. */
export function setImpactItemField(risk: any, listKey: 'fi' | 'rfi', itemIndex: number, field: string, event: Event) {
  const value = inputValue(event)
  risk[listKey][itemIndex][field] = field === 'a' ? Math.max(0, +value || 0) : value
  markFormTouched(listKey === 'fi' ? 'ik' : 'rk')
  logAudit('Edit ' + (listKey === 'fi' ? 'inherent' : 'residual') + ' impact item', risk.code)
}
