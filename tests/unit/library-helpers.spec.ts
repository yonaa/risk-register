import { beforeEach, describe, expect, it } from 'vitest'
import { applyLibraryPick, functionName, groupLibraryItems, libraryEvent, libraryPool, librarySector, RISK_LIBRARY, registerState, unitFunction } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('sector library helpers', () => {
  beforeEach(resetDemoState)

  it('uses the explicit unit function, else guesses from the name, else inherits the parent', () => {
    registerState.org.push({ id: 'X1', t: 'section', p: 'SA', n: { en: 'Treasury desk', id: 'Meja perbendaharaan' } })
    registerState.org.push({ id: 'X2', t: 'section', p: 'IT', n: 'Helpdesk' })

    expect(unitFunction('SA')).toBe('com')
    expect(unitFunction('PL')).toBe('plan')
    expect(unitFunction('X1')).toBe('fin')
    expect(unitFunction('X2')).toBe('it')
    expect(functionName('fin')).toBe('Finance & treasury')
  })

  it('reads the library sector from the company, falling back to food distribution', () => {
    expect(librarySector()).toBe('food')

    registerState.org[0].sec = 'unknown'
    expect(librarySector()).toBe('food')
  })

  it('tags every library objective with a function and covers the support functions', () => {
    const functionKeys = RISK_LIBRARY.food.o.map((objective: any) => objective.f)

    expect(functionKeys.every(Boolean)).toBe(true)
    expect(functionKeys).toEqual(expect.arrayContaining(['com', 'plan', 'ops', 'hse', 'it', 'fin', 'hr', 'prc', 'lgl']))
    expect(registerState.org.filter((orgUnit: any) => orgUnit.p === 'COR')).toHaveLength(5)
  })

  it('sorts items for this unit first with a group label', () => {
    const grouped = groupLibraryItems({ u: 'IT' }, [['a', 'fin'], ['b', 'it']], (item) => item[1])

    expect(grouped[0]).toEqual(['b', 'it', 'For this unit: IT & systems'])
  })

  it('applies event and action picks to a risk', () => {
    const risk = registerState.risks[0]
    const actionCount = risk.acts.length

    applyLibraryPick('e', '0.0', risk)
    expect(libraryEvent(risk)).not.toBeNull()
    expect(libraryPool(risk)).toHaveLength(1)

    applyLibraryPick('a', '0.0.0', risk)
    expect(risk.acts).toHaveLength(actionCount + 1)
    expect(registerState.audit[0].a).toBe('Library a')
  })

  it('creates a new objective with a UUID when the current one is shared', () => {
    const risk = registerState.risks[0]
    const sharedObjective = risk.o

    registerState.objs = registerState.objs.filter((objective: any) => objective.id === sharedObjective)
    applyLibraryPick('o', '1', risk)

    expect(risk.o).not.toBe(sharedObjective)
    expect(risk.o).toMatch(/^[0-9a-f-]{36}$/)
  })
})
