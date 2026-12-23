import { beforeEach, describe, expect, it } from 'vitest'
import { categoryById, costVariance, isAboveAppetite, inherentScore, realisedCost, registerState, riskAppetite, treatmentCost } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('per-risk appetite and treatment cost', () => {
  beforeEach(resetDemoState)

  it('uses the risk own appetite target, else the category default', () => {
    const risk = registerState.risks[0]
    risk.app = null

    expect(riskAppetite(risk)).toBe(categoryById(risk.cat).app)

    risk.app = inherentScore(risk)
    expect(isAboveAppetite(risk)).toBe(false)

    risk.app = inherentScore(risk) - 1
    expect(isAboveAppetite(risk)).toBe(true)
  })

  it('sums planned and realised cost and reports the variance in %', () => {
    const risk: any = { acts: [{ c: 100, rc: 90 }, { c: '50', rc: 0 }, { c: null }] }

    expect(treatmentCost(risk)).toBe(150)
    expect(realisedCost(risk)).toBe(90)
    expect(costVariance(100, 90)).toBe(-10)
    expect(costVariance(200, 250)).toBe(25)
    expect(costVariance(0, 10)).toBeNull()
  })
})
