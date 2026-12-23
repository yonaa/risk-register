import { registerState, viewState } from './risk.model'
import { localize } from './localization'
import { inherentScore, riskLevel } from './scoring'
import { causeList } from './risk-lists'

export const categoryById = (categoryId: string): any => (
  registerState.cats.find((category: any) => category.id === categoryId) || { n: categoryId, app: 9, sub: '' }
)

export const unitById = (unitId: string): any => registerState.org.find((orgUnit: any) => orgUnit.id === unitId)

export const unitName = (unitId: string) => localize(unitById(unitId)?.n) || unitId

export const objectiveById = (objectiveId: string): any => (
  registerState.objs.find((objective: any) => objective.id === objectiveId)
)

export const controlById = (controlId: string): any => registerState.ctrls.find((control: any) => control.id === controlId)

/** The user the app is "acting as". */
export const currentUser = (): any => registerState.users.find((user: any) => user.id === registerState.actas) || registerState.users[0]

/** Units that own risks: departments and sections. */
export const riskUnits = () => registerState.org.filter(
  (orgUnit: any) => orgUnit.t === 'department' || orgUnit.t === 'section',
)

/** Risk code prefix from the unit id capitals, e.g. "TI". */
export const unitCodePrefix = (unitId: string) => unitId.replace(/[^A-Z]/g, '').slice(0, 2) || 'RK'

/** Risks the pages list. */
export const visibleRisks = (): any[] => registerState.risks

/** Register filter + topbar search (also used by monitoring pages). */
export const filteredRisks = () => {
  const filters = viewState.filters
  const searchText = (viewState.search || '').toLowerCase()

  return visibleRisks().filter((risk: any) => {
    const searchable = [risk.code, localize(risk.ev), ...causeList(risk), unitName(risk.u)].join(' ').toLowerCase()

    return (!filters.u || risk.u === filters.u)
      && (!filters.c || risk.cat === filters.c)
      && (filters.l === '' || riskLevel(inherentScore(risk)).i === +filters.l)
      && (!filters.s || risk.st === filters.s)
      && (!searchText || searchable.includes(searchText))
  })
}
