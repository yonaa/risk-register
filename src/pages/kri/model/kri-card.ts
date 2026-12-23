import { registerState, localize, normalizeKri, kriRating, kriStatus } from '@/entities/risk'

export interface KriCardModel {
  risk: any
  kri: any
  currentValue: number | undefined
  currentBandIndex: number
  status: string
  escalatedAction: any
  projectedBandIndex: number | null
  comparator: string
  unitLabel: string
  monthValues: (number | undefined)[]
}

const lastValue = (risk: any) => risk.kv[risk.kv.length - 1]

/** KRI cards sorted worst current band first. */
export function buildKriCards(risks: any[]): KriCardModel[] {
  const sortedRisks = [...risks].sort(
    (first: any, second: any) => kriRating(second.kri, lastValue(second)) - kriRating(first.kri, lastValue(first)),
  )

  return sortedRisks.map((risk: any) => {
    const kri = normalizeKri(risk.kri)
    const currentValue = lastValue(risk)
    const monthCount = Math.max(risk.kv.length, registerState.period + 1)

    return {
      risk,
      kri,
      currentValue,
      currentBandIndex: kriRating(kri, currentValue),
      status: kriStatus(risk),
      escalatedAction: risk.acts.find((action: any) => action.esc),
      projectedBandIndex: kri.pj == null ? null : kriRating(kri, kri.pj),
      comparator: kri.d === 'down' ? '≥' : '≤',
      unitLabel: localize(kri.u),
      monthValues: Array.from({ length: monthCount }, (_, monthIndex) => risk.kv[monthIndex]),
    }
  })
}
