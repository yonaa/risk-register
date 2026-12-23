import { beforeEach, describe, expect, it } from 'vitest'
import { impactItemRupiah, recalculateRisk, registerState, rupiahLevel, sumImpactItems, toleranceLimit } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('BTR impact items', () => {
  beforeEach(resetDemoState)

  it('converts USD items with the exchange rate and sums gross', () => {
    registerState.fx = 15000

    expect(impactItemRupiah({ a: 2, cu: 'USD' })).toBe(30000)
    expect(impactItemRupiah({ a: 5, cu: 'IDR' })).toBe(5)
    expect(sumImpactItems([{ a: 1e6, cu: 'IDR' }, { a: 100, cu: 'USD' }])).toBe(1e6 + 1.5e6)
  })

  it('derives the BTR tier from the ratio to the limit', () => {
    const limit = toleranceLimit()

    expect(rupiahLevel(0.1 * limit)).toBe(1)
    expect(rupiahLevel(0.5 * limit)).toBe(3)
    expect(rupiahLevel(2 * limit)).toBe(5)
  })

  it('recalculates rp, fin level, P and keeps residual I at least the residual BTR tier', () => {
    const limit = toleranceLimit()
    const risk: any = {
      fi: [{ d: 'a', a: 0.5 * limit, cu: 'IDR' }],
      rfi: [{ d: 'b', a: 0.7 * limit, cu: 'IDR' }],
      dm: { fin: 1 },
      pp: 55,
      rpp: 5,
      rI: 1,
    }

    recalculateRisk(risk)

    expect(risk.rp).toBe(0.5 * limit)
    expect(risk.dm.fin).toBe(3)
    expect(risk.P).toBe(3)
    expect(risk.rP).toBe(1)
    expect(risk.rI).toBe(4)

    risk.rI = 5
    recalculateRisk(risk)
    expect(risk.rI).toBe(5)
  })
})
