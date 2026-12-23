/**
 * BTR rules: the financial impact is the GROSS sum of line items (USD × exchange rate fx).
 * Indices derive from it: the fin dimension = BTR tier of the inherent sum, P follows the %,
 * residual I never drops below the BTR tier of the residual sum. Net value = impact × P% is display only.
 */
import { registerState } from './risk.model'
import { probabilityLevel, rupiahLevel } from './scoring'

export const impactItemRupiah = (item: any) => (+item.a || 0) * (item.cu === 'USD' ? registerState.fx : 1)

export const sumImpactItems = (items: any[]) => items.reduce((total, item) => total + impactItemRupiah(item), 0)

/** Re-derive rp / rrp, the fin impact level and P / rP from the form inputs (in place). */
export function recalculateRisk(risk: any) {
  const inherentImpact = sumImpactItems(risk.fi || [])
  const residualImpact = sumImpactItems(risk.rfi || [])
  const inherentProbability = probabilityLevel(risk.pp)
  const residualProbability = probabilityLevel(risk.rpp)
  const financialLevel = rupiahLevel(inherentImpact)
  const residualImpactLevel = Math.max(+risk.rI || 1, rupiahLevel(residualImpact))

  // assign only on change so the deep watcher settles
  if (risk.rp !== inherentImpact) risk.rp = inherentImpact
  if (risk.rrp !== residualImpact) risk.rrp = residualImpact
  if (risk.dm.fin !== financialLevel) risk.dm.fin = financialLevel
  if (risk.P !== inherentProbability) risk.P = inherentProbability
  if (risk.rP !== residualProbability) risk.rP = residualProbability
  if (risk.rI !== residualImpactLevel) risk.rI = residualImpactLevel
}
