import { beforeEach, describe, expect, it } from 'vitest'
import { controlById, highestImpact, libraryEvent, localize, objectiveById, registerState, rupiahLevel, unitById } from '@/entities/risk'
import { nextTick } from 'vue'
import { resetDemoState } from '../demo-state'

describe('demo register', () => {
  beforeEach(resetDemoState)

  it('has 20 risks with unique codes that link to a unit, objective, controls and library event', () => {
    const { risks } = registerState

    expect(risks).toHaveLength(20)
    expect(new Set(risks.map((risk: any) => risk.code)).size).toBe(20)

    for (const risk of risks) {
      expect(unitById(risk.u)).toBeTruthy()
      expect(objectiveById(risk.o).u).toBe(risk.u)
      expect(risk.ctrls.every(controlById)).toBe(true)
      expect(localize(libraryEvent(risk).n)).toBe(localize(risk.ev))
      expect(risk.em).toMatch(/@kalandra\.example$/)
    }
  })

  it('lowers every threat after treatment and keeps text in two languages', async () => {
    await nextTick()

    for (const risk of registerState.risks) {
      if (risk.tp === 'Threat') {
        expect(risk.rP * risk.rI, risk.code).toBeLessThanOrEqual(risk.P * highestImpact(risk))
      }

      expect(risk.dm.fin).toBe(rupiahLevel(risk.rp))
      expect(risk.ev.en).not.toBe(risk.ev.id)
    }
  })
})
