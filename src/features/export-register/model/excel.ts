/** 38-column spreadsheet layout: header + rows, used by Import/Export and Register. */
import { registerState, localize, categoryById, unitName, objectiveById, controlById, highestImpact, inherentScore, residualScore, riskLevel, netExposure, residualNetExposure, actionProgress, causeList, numberedText, treatmentCost } from '@/entities/risk'

export const EXCEL_HEADERS = ['Code', 'No.', 'State', 'Threat or opportunity', 'Category', 'Unit', 'Objective', 'Year', 'Risk event', 'Causes', 'Indicators', 'Controls', 'Consequence', 'Likelihood level', 'Impact level', 'Score before action', 'Level before action', 'Likelihood %', 'Money impact (Rp)', 'Expected loss (Rp)', 'Owner', 'Owner position', 'Owner phone', 'Owner e-mail', 'Strategy', 'Actions', 'Action cost (Rp)', 'Actions done', 'Likelihood level after action', 'Impact level after action', 'Score after action', 'Level after action', 'Likelihood % after action', 'Money impact after action (Rp)', 'Expected loss after action (Rp)', 'Reporting unit', 'Review note', 'Next review']

/** One row per risk, in EXCEL_HEADERS column order; repeatable lists become numbered text ("1. … 2. …"). */
export const excelRows = () => registerState.risks.map((risk: any, riskIndex: number) => {
  const doneActionNames = risk.acts
    .filter((action: any) => actionProgress(action).d)
    .map((action: any) => localize(action.n))

  return [
    risk.code,
    riskIndex + 1,
    risk.state,
    risk.tp,
    localize(categoryById(risk.cat).n),
    unitName(risk.u),
    localize(objectiveById(risk.o)?.n),
    2026,
    localize(risk.ev),
    numberedText(causeList(risk)),
    numberedText(risk.kris.map((kri: any) => localize(kri.n)).filter(Boolean)),
    numberedText(risk.ctrls.map((controlId: string) => localize(controlById(controlId)?.n)).filter(Boolean)),
    localize(risk.qi),
    risk.P,
    highestImpact(risk),
    inherentScore(risk),
    riskLevel(inherentScore(risk)).n,
    risk.pp / 100,
    risk.rp,
    netExposure(risk),
    risk.owner || '',
    localize(risk.pos),
    risk.hp || '',
    risk.em || '',
    risk.strat,
    numberedText(risk.acts.map((action: any) => localize(action.n))),
    treatmentCost(risk),
    risk.done || numberedText(doneActionNames),
    risk.rP,
    risk.rI,
    residualScore(risk),
    riskLevel(residualScore(risk)).n,
    risk.rpp / 100,
    risk.rrp,
    residualNetExposure(risk),
    unitName(risk.u),
    risk.rv || '',
    risk.nrv || '',
  ]
})
