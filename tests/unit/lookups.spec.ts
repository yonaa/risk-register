import { beforeEach, describe, expect, it } from 'vitest'
import { categoryById, filteredRisks, registerState, riskUnits, unitCodePrefix, unitName, viewState } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('lookups', () => {
  beforeEach(() => {
    resetDemoState()
    viewState.filters = { u: '', c: '', l: '', s: '' }
    viewState.search = ''
  })

  it('resolves names and defaults', () => {
    expect(unitName('WH')).toBe('Warehousing')
    expect(unitName('missing')).toBe('missing')
    expect(categoryById('nope')).toMatchObject({ n: 'nope', app: 9 })
    expect(unitCodePrefix('SA')).toBe('SA')
    expect(unitCodePrefix('abc')).toBe('RK')
    expect(riskUnits().every((orgUnit: any) => ['department', 'section'].includes(orgUnit.t))).toBe(true)
  })

  it('filters the register by unit and search text', () => {
    viewState.filters.u = 'SA'
    expect(filteredRisks().length).toBeGreaterThan(0)
    expect(filteredRisks().every((risk: any) => risk.u === 'SA')).toBe(true)

    viewState.filters.u = ''
    viewState.search = registerState.risks[0].code.toLowerCase()
    expect(filteredRisks().map((risk: any) => risk.code)).toContain(registerState.risks[0].code)
  })
})
