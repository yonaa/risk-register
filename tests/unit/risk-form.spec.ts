import { beforeEach, describe, expect, it } from 'vitest'
import { registerState, viewState } from '@/entities/risk'
import { findOrCreateObjective, isNegatedObjective, nextRiskCode } from '@/features/risk-form'
import { setProbabilityPercent, setProbabilityLevel } from '@/features/risk-form/model/risk-form'
import { nextTick } from 'vue'
import { resetDemoState } from '../demo-state'

const inputEvent = (value: string) => ({ target: { value } }) as unknown as Event

describe('risk form model', () => {
  beforeEach(resetDemoState)

  it('rejects events that only negate the objective', () => {
    expect(isNegatedObjective('Gagal mencapai target pendapatan')).toBe(true)
    expect(isNegatedObjective('Ransomware encrypts the order database server')).toBe(false)
  })

  it('picks the first free risk code for a unit', () => {
    const usedCodes = registerState.risks.filter((risk: any) => risk.code.startsWith('SA-')).length

    expect(nextRiskCode('SA')).toBe('SA-' + String(usedCodes + 1).padStart(2, '0'))
  })

  it('reuses an objective by text, otherwise creates one with a UUID', () => {
    const existing = registerState.objs[0]

    expect(findOrCreateObjective(existing.u, existing.n)).toEqual({ objective: existing, isNew: false })

    const created = findOrCreateObjective('SA', 'Brand new objective 2026')

    expect(created.isNew).toBe(true)
    expect(created.objective.id).toMatch(/^[0-9a-f-]{36}$/)
  })

  it('lets P follow the typed P% (no lock), and a level pick move the % to its midpoint', async () => {
    const risk = registerState.risks[0]

    setProbabilityPercent(risk, 'pp', inputEvent('90'))
    await nextTick()
    expect(risk.pp).toBe(90)
    expect(risk.P).toBe(5)
    expect(viewState.error).toBe('')

    setProbabilityLevel(risk, 'pp', 2)
    await nextTick()
    expect(risk.P).toBe(2)

    setProbabilityPercent(risk, 'pp', inputEvent('150'))
    expect(risk.pp).toBe(100)
  })
})
