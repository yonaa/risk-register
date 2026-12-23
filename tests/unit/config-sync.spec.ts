import { describe, expect, it } from 'vitest'
import { pushSharedConfig, syncSharedConfig, viewState } from '@/entities/risk'

describe('shared config sync', () => {
  it('stays local without a shared database, silently', async () => {
    expect(() => pushSharedConfig()).not.toThrow()

    await syncSharedConfig()

    expect(viewState.toasts).toHaveLength(0)
  })
})
