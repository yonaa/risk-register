import { localize } from './localization'
import { unitName, visibleRisks } from './lookups'
import { highestImpact, inherentScore, netExposure, residualNetExposure, residualScore, riskAppetite, riskProgress } from './scoring'

/** Consolidation rows: every risk of the entity, grouped by unit (e = unit id). */
export const holdingRows = (risks: any[] = visibleRisks()) => risks.map((risk: any) => ({
  e: risk.u,
  en: unitName(risk.u),
  app: riskAppetite(risk),
  code: risk.code,
  u: unitName(risk.u),
  ev: localize(risk.ev),
  cat: risk.cat,
  P: risk.P,
  I: highestImpact(risk),
  rP: risk.rP,
  rI: risk.rI,
  si: inherentScore(risk),
  sr: residualScore(risk),
  n: netExposure(risk),
  nr: residualNetExposure(risk),
  st: risk.st,
  pg: riskProgress(risk),
  live: 1,
}))
