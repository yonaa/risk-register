import { beforeEach, describe, expect, it } from 'vitest'
import {
  actionProgress, bandLowerBound, highestImpact, isAboveAppetite, LEVEL_BANDS, probabilityLevel, probabilityMidpoint,
  registerState, residualScore, riskProgress, rupiahLevel, rupiahRangeText, toleranceLimit,
} from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('scoring', () => {
  beforeEach(resetDemoState)

  it('maps probability percent to levels 1-5', () => {
    expect([0, 10, 11, 40, 60, 80, 81].map(probabilityLevel)).toEqual([1, 1, 2, 2, 3, 4, 5])
    expect(probabilityMidpoint(3)).toBe(51)
  })

  it('derives rupiah levels from the risk tolerance (BTR)', () => {
    const limit = toleranceLimit()

    expect(limit).toBe(registerState.revenue * registerState.btrPct / 100)
    expect(rupiahLevel(limit * 0.2)).toBe(1)
    expect(rupiahLevel(limit * 0.5)).toBe(3)
    expect(rupiahLevel(limit * 2)).toBe(5)
    expect(rupiahRangeText(1).startsWith('≤ ')).toBe(true)
    expect(rupiahRangeText(5).startsWith('> ')).toBe(true)
  })

  it('scores impact, residual and appetite', () => {
    const risk = { P: 3, dm: { fin: 2, ops: 4 }, rP: 2, rI: 3, cat: 'haz' }

    expect(highestImpact({ dm: {} })).toBe(1)
    expect(residualScore(risk)).toBe(6)
    expect(isAboveAppetite(risk)).toBe(true)
  })

  it('finds the lowest score of each band', () => {
    const bands = LEVEL_BANDS.iso

    expect(bands.map((_, bandIndex) => bandLowerBound(bands, bandIndex))).toEqual([1, 4, 8, 15])
  })

  it('tracks action progress and lateness', () => {
    registerState.period = 2
    const action = { pl: [1, 1, 1, 1], re: [1, 0, 0, 0] }

    expect(actionProgress(action)).toEqual({ p: 3, d: 1, tot: 4, pct: 25, late: true })
    expect(riskProgress({ acts: [] })).toBe(0)
    expect(riskProgress({ acts: [action, { pl: [1], re: [1] }] })).toBe(63)
  })
})
