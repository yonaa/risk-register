import { RISK_LIBRARY, librarySector, localize, registerState, unitFunction, UNIT_FUNCTIONS, visibleRisks } from '@/entities/risk'

/** Objectives of the entity's sector with their library index. */
export const sectorObjectives = (): [number, any][] => (RISK_LIBRARY[librarySector()]?.o ?? []).map((objective: any, objectiveIndex: number) => [objectiveIndex, objective])

const matchesQuery = (objective: any, query: string) => {
  if (!query) {
    return true
  }

  const needle = query.toLowerCase()
  const texts = [objective.n, ...objective.ev.flatMap((event: any) => [event.n, ...event.ca])].map((text) => localize(text).toLowerCase())

  return texts.some((text) => text.includes(needle))
}

/** Objectives for one function ('' = all) whose objective, event or cause text contains the query. */
export const filterObjectives = (functionKey: string, query: string) => sectorObjectives().filter(
  ([, objective]) => (!functionKey || objective.f === functionKey) && matchesQuery(objective, query.trim()),
)

/** [function key, objective count] for every function that has objectives, in UNIT_FUNCTIONS order. */
export const functionCounts = (): [string, number][] => UNIT_FUNCTIONS
  .map(([functionKey]) => [functionKey, sectorObjectives().filter(([, objective]) => objective.f === functionKey).length] as [string, number])
  .filter(([, objectiveCount]) => objectiveCount > 0)

/** Units (not the company) whose function is this key. */
export const unitsWithFunction = (functionKey: string) => registerState.org.filter(
  (orgUnit: any) => orgUnit.p && unitFunction(orgUnit.id) === functionKey,
)

/** Risks that came from this library event: picked from it, or with the same event text. */
export const risksFromEvent = (objectiveIndex: number, eventIndex: number, event: any) => visibleRisks().filter(
  (risk: any) => (risk.lib?.o === objectiveIndex && risk.lib?.e === eventIndex) || localize(risk.ev) === localize(event.n),
)
