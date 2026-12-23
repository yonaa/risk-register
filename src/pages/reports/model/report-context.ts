/** Shared bits for the report sheets: table shape, active/retired split, register number, ranking. */
import { registerState, pickLanguage, LEVEL_BANDS, MONTHS, inherentScore, netExposure, visibleRisks } from '@/entities/risk'

export interface ReportTable {
  headers: any[]
  rows: any[][]
}

export const isRetired = (risk: any) => risk.state === 'Retired' || risk.state === 'Inactive'

export const percentText = (value: number | null) => (value == null ? '—' : value + '%')

/** Everything a sheet needs, computed once per build. */
export function reportContext() {
  const risks: any[] = visibleRisks()
  const activeRisks = risks.filter((risk) => !isRetired(risk))

  return {
    risks,
    activeRisks,
    levelBands: LEVEL_BANDS[registerState.std as keyof typeof LEVEL_BANDS] as any[],
    monthNames: (MONTHS as any)[registerState.lang] as string[],
    unitIds: [...new Set<string>(risks.map((risk) => risk.u))],
    registerNumber: (risk: any) => risks.indexOf(risk) + 1,
    /** Active risks, highest inherent score first, then highest net value. */
    ranked: [...activeRisks].sort((first, second) => inherentScore(second) - inherentScore(first) || netExposure(second) - netExposure(first)),
    levelName: (band: any) => (registerState.lang === 'id' ? band[3] : band[2]),
    pickLanguage,
  }
}

export type ReportContext = ReturnType<typeof reportContext>
