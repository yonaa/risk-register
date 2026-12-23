import { afterEach, describe, expect, it, vi } from 'vitest'

describe('Simple / Complete interface mode', () => {
  afterEach(() => {
    localStorage.removeItem('risk-register-ux')
    vi.resetModules()
  })

  it('starts Simple when nothing is stored', async () => {
    localStorage.removeItem('risk-register-ux')
    const { isSimpleMode } = await import('@/entities/risk/model/interface-mode')

    expect(isSimpleMode()).toBe(true)
  })

  it('persists the choice per browser and restores it on the next load', async () => {
    const firstLoad = await import('@/entities/risk/model/interface-mode')
    firstLoad.setInterfaceMode('complete')

    expect(localStorage.getItem('risk-register-ux')).toBe('complete')

    vi.resetModules()
    const secondLoad = await import('@/entities/risk/model/interface-mode')

    expect(secondLoad.isSimpleMode()).toBe(false)
    expect(secondLoad.interfaceMode.value).toBe('complete')
  })
})
