import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRiskStore, createSeedState, seedRisks, riskLevel, inherentScore } from '@/entities/risk'

describe('risk store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with the demo register', () => {
    const riskStore = useRiskStore()

    expect(riskStore.registerState.risks.length).toBeGreaterThan(0)
  })

  it('resets the register to a new state', () => {
    const riskStore = useRiskStore()
    const demoState = { ...createSeedState(), risks: seedRisks().slice(0, 1) }

    riskStore.resetTo(demoState)

    expect(riskStore.registerState.risks).toHaveLength(1)
  })
})

describe('risk level bands (ISO)', () => {
  it.each([
    [3, 'Low'],
    [4, 'Medium'],
    [12, 'High'],
    [15, 'Very high'],
  ])('score %i is %s', (score, levelName) => {
    expect(riskLevel(score).n).toBe(levelName)
  })

  it('inherent score is probability times the highest impact', () => {
    const risk = { P: 3, dm: { fin: 2, ops: 4 } }

    expect(inherentScore(risk)).toBe(12)
  })
})

describe('reset to demo', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('keeps the shared config unless asked to reset it too', () => {
    const riskStore = useRiskStore()
    riskStore.registerState.revenue = 1
    riskStore.registerState.risks = []

    riskStore.resetToDemo(false)

    expect(riskStore.registerState.revenue).toBe(1)
    expect(riskStore.registerState.risks.length).toBeGreaterThan(0)

    riskStore.resetToDemo(true)

    expect(riskStore.registerState.revenue).toBe(createSeedState().revenue)
    expect(riskStore.registerState.audit[0].a).toBe('Reset demo')
  })
})
