import { registerState } from './risk.model'
import { formatRupiahShort } from './localization'
import { categoryById } from './lookups'

/** Risk tolerance (BTR) in rupiah: revenue × BTR %. */
export const toleranceLimit = () => registerState.revenue * registerState.btrPct / 100

/** Probability % range per level 1-5. */
export const PROBABILITY_RANGES = [[0, 10], [11, 40], [41, 60], [61, 80], [81, 100]]

export const probabilityLevel = (percent: number) => {
  if (percent <= 10) return 1
  if (percent <= 40) return 2
  if (percent <= 60) return 3
  if (percent <= 80) return 4

  return 5
}

/** Rupiah impact range for an impact level: 20% of BTR per level. */
export const rupiahRange = (level: number) => [
  level === 1 ? 0 : toleranceLimit() * 0.2 * (level - 1),
  level === 5 ? Infinity : toleranceLimit() * 0.2 * level,
]

export const rupiahLevel = (amount: number) => {
  const limit = toleranceLimit()

  if (amount <= limit * 0.2) return 1
  if (amount <= limit * 0.4) return 2
  if (amount <= limit * 0.6) return 3
  if (amount <= limit * 0.8) return 4

  return 5
}

export const rupiahRangeText = (level: number) => {
  const [lowerBound, upperBound] = rupiahRange(level)

  if (level === 1) {
    return '≤ ' + formatRupiahShort(upperBound)
  }

  if (level === 5) {
    return '> ' + formatRupiahShort(lowerBound)
  }

  return formatRupiahShort(lowerBound) + ' – ' + formatRupiahShort(upperBound)
}

export const highestImpact = (risk: any) => Math.max(1, ...Object.values(risk.dm) as number[])

export const inherentScore = (risk: any) => risk.P * highestImpact(risk)

export const residualScore = (risk: any) => risk.rP * risk.rI

/** Level bands per standard: [max score, colour token, EN, ID]. */
export const LEVEL_BANDS: Record<string, [number, string, string, string][]> = {
  iso: [[3, 'var(--lv-low)', 'Low', 'Rendah'], [6, 'var(--lv-med)', 'Medium', 'Sedang'], [12, 'var(--lv-high)', 'High', 'Tinggi'], [25, 'var(--lv-vh)', 'Very high', 'Sangat tinggi']],
  five: [[3, 'var(--lv-low)', 'Low', 'Rendah'], [5, 'var(--lv-ltm)', 'Low to moderate', 'Rendah ke menengah'], [9, 'var(--lv-med)', 'Moderate', 'Menengah'], [14, 'var(--lv-high)', 'Moderate to high', 'Menengah ke tinggi'], [25, 'var(--lv-vh)', 'High', 'Tinggi']],
}

/** Every score a 5×5 matrix can produce. */
export const POSSIBLE_SCORES = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 25]

/** Lowest score in band `bandIndex`. */
export const bandLowerBound = (bands: any[], bandIndex: number) => {
  if (!bandIndex) {
    return 1
  }

  return POSSIBLE_SCORES.find((score) => score > bands[bandIndex - 1][0])
}

/** Level of a score: i band index, c fill colour, t text colour, n name. */
export const riskLevel = (score: number) => {
  const bands = LEVEL_BANDS[registerState.std]
  const bandIndex = bands.findIndex((band) => score <= band[0])
  const band = bands[bandIndex]

  return { i: bandIndex, c: band[1], t: band[1].replace(')', '-t)'), n: registerState.lang === 'id' ? band[3] : band[2] }
}

/** Appetite of one risk: its own target or the category default. */
export const riskAppetite = (risk: any): number => +risk.app || categoryById(risk.cat).app

export const isAboveAppetite = (risk: any) => inherentScore(risk) > riskAppetite(risk)

/** Planned treatment cost = sum of action costs. */
export const treatmentCost = (risk: any) => risk.acts.reduce((total: number, action: any) => total + (+action.c || 0), 0)

/** Realised treatment cost = sum of realised action costs (rc). */
export const realisedCost = (risk: any) => risk.acts.reduce((total: number, action: any) => total + (+action.rc || 0), 0)

/** Cost variance in % (one decimal) = (realised − plan) / plan; null without a plan. */
export const costVariance = (plannedCost: number, realised: number) => {
  if (!(plannedCost > 0)) {
    return null
  }

  return Math.round((realised - plannedCost) / plannedCost * 1000) / 10
}

export const netExposure = (risk: any) => risk.pp / 100 * risk.rp

export const residualNetExposure = (risk: any) => risk.rpp / 100 * risk.rrp

export const probabilityMidpoint = (level: number) => {
  const [lowerBound, upperBound] = PROBABILITY_RANGES[level - 1]

  return Math.round((lowerBound + upperBound) / 2)
}

export const rupiahMidpoint = (level: number) => {
  const [lowerBound, upperBound] = rupiahRange(level)

  return level === 5 ? Math.round(lowerBound * 1.15) : Math.round((lowerBound + upperBound) / 2)
}

/** Treatment action progress: p planned so far, d done, tot total planned, pct done %, late = a planned month passed undone. */
export const actionProgress = (action: any) => {
  const plannedSoFar = action.pl.slice(0, registerState.period + 1).filter(Boolean).length
  const done = action.re.filter(Boolean).length
  const totalPlanned = action.pl.filter(Boolean).length || 1
  const late = action.pl
    .slice(0, registerState.period + 1)
    .some((planned: any, monthIndex: number) => planned && !action.re[monthIndex])

  return { p: plannedSoFar, d: done, tot: totalPlanned, pct: Math.round(done / totalPlanned * 100), late }
}

export const riskProgress = (risk: any) => {
  if (!risk.acts.length) {
    return 0
  }

  const totalPercent = risk.acts.reduce((sum: number, action: any) => sum + actionProgress(action).pct, 0)

  return Math.round(totalPercent / risk.acts.length)
}
