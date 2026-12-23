import { beforeEach, describe, expect, it, vi } from 'vitest'
import { editRisk, isFormOnPage, setInterfaceMode, isNavHidden, logAudit, registerState, toast, toTsv, viewState } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('audit, toasts and navigation helpers', () => {
  beforeEach(resetDemoState)

  it('logs newest first and caps the log at 300', () => {
    for (let entryNumber = 0; entryNumber < 305; entryNumber++) {
      logAudit('Test', String(entryNumber))
    }

    expect(registerState.audit).toHaveLength(300)
    expect(registerState.audit[0].d).toBe('304')
  })

  it('shows a toast with a UUID and hides it again', () => {
    vi.useFakeTimers()
    toast('Saved')

    expect(viewState.toasts.at(-1).id).toMatch(/^[0-9a-f-]{36}$/)

    vi.advanceTimersByTime(2600)
    expect(viewState.toasts.some((shownToast: any) => shownToast.m === 'Saved')).toBe(false)
    vi.useRealTimers()
  })

  it('builds tab-separated text without tabs or newlines in cells', () => {
    expect(toTsv(['a', 'b'], [['x\ty', null]])).toBe('a\tb\nx y\t')
  })

  it('opens a risk on the form page by default and in a popup in the excel layout', () => {
    const riskCode = registerState.risks[0].code

    setInterfaceMode('complete')
    expect(isFormOnPage()).toBe(true)
    expect(isNavHidden('input')).toBe(false)

    editRisk(riskCode)

    expect(viewState.editCode).toBe(riskCode)
    expect(viewState.excelForm).toMatchObject({ code: riskCode, nw: 0 })

    registerState.form = 'excel'
    expect(isFormOnPage()).toBe(false)
    expect(isNavHidden('input')).toBe(true)

    setInterfaceMode('simple')
    expect(isFormOnPage()).toBe(true)
  })
})
