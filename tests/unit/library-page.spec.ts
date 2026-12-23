import { beforeEach, describe, expect, it } from 'vitest'
import { registerState } from '@/entities/risk'
import { filterObjectives, functionCounts, risksFromEvent, sectorObjectives, unitsWithFunction } from '@/pages/library/model/library-page'
import { resetDemoState } from '../demo-state'

describe('risk library page model', () => {
  beforeEach(resetDemoState)

  it('filters objectives by function and by text in objective, event or cause', () => {
    expect(filterObjectives('', '')).toHaveLength(sectorObjectives().length)
    expect(filterObjectives('it', '').every(([, objective]) => objective.f === 'it')).toBe(true)
    expect(filterObjectives('', 'ransomware').map(([, objective]) => objective.f)).toEqual(['it'])
    expect(filterObjectives('hr', 'ransomware')).toHaveLength(0)
  })

  it('counts objectives per function and lists the units of a function', () => {
    const counts = Object.fromEntries(functionCounts())

    expect(counts.it).toBe(1)
    expect(counts.com).toBeGreaterThan(1)
    expect(unitsWithFunction('it').map((orgUnit: any) => orgUnit.id)).toEqual(['IT'])
  })

  it('links a library event to the risks that use it', () => {
    const [objectiveIndex, objective] = sectorObjectives()[0]
    const risk = registerState.risks[0]
    risk.lib = { s: 'food', o: objectiveIndex, e: 0 }

    expect(risksFromEvent(objectiveIndex, 0, objective.ev[0]).map((linked: any) => linked.code)).toContain(risk.code)
  })
})
