import { MONTHS } from '@/shared/config'
import { registerState } from './risk.model'
import { localize, translate } from './localization'
import { currentUser } from './lookups'
import { isInScope } from './permissions'
import { actionProgress } from './scoring'
import { kriStatus } from './kri'

export type RiskTask = { code?: string; txt: string; pg: string }

/** "My tasks" for the acting role; null for viewers (no task list at all). */
export function myTasks(): RiskTask[] | null {
  const user = currentUser()
  const userRole = user.r

  if (userRole === 'view') {
    return null
  }

  if (userRole === 'admin') {
    return [{ txt: translate('tkAdm'), pg: 'org' }]
  }

  const taskList: RiskTask[] = []
  const monthName = (MONTHS as any)[registerState.lang][registerState.period]
  const scopedRisks = registerState.risks.filter((risk: any) => userRole === 'rm' || isInScope(user, risk))

  const addTask = (risk: any, text: string, page: string) => {
    taskList.push({ code: risk.code, txt: text, pg: page })
  }

  scopedRisks
    .filter((risk: any) => risk.st === 'Returned')
    .forEach((risk: any) => addTask(risk, translate('tkRet'), 'input'))

  if (userRole === 'rm') {
    registerState.risks
      .filter((risk: any) => risk.st === 'Submitted')
      .forEach((risk: any) => addTask(risk, translate('tkRev'), 'approval'))

    registerState.risks
      .filter((risk: any) => risk.st === 'Reviewed')
      .forEach((risk: any) => addTask(risk, translate('tkApp'), 'approval'))
  } else {
    scopedRisks
      .filter((risk: any) => risk.st === 'Draft')
      .forEach((risk: any) => addTask(risk, translate('tkDraft'), 'input'))
  }

  scopedRisks
    .filter((risk: any) => risk.kri?.n && localize(risk.kri.n) && risk.kv[registerState.period] == null)
    .forEach((risk: any) => addTask(risk, translate('tkKri', { m: monthName }), 'kri'))

  scopedRisks
    .filter((risk: any) => risk.kv.length && kriStatus(risk) === 'Breach' && !risk.acts.some((action: any) => action.esc))
    .forEach((risk: any) => addTask(risk, translate('tkEsc'), 'kri'))

  scopedRisks
    .filter((risk: any) => risk.acts.some((action: any) => actionProgress(action).late))
    .forEach((risk: any) => addTask(risk, translate('tkLate'), 'treatment'))

  return taskList
}
