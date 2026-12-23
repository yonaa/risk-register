import { describe, expect, it } from 'vitest'
import { isKriValid, kriBandLimits, kriRating, kriStatus, normalizeKri } from '@/entities/risk'

describe('KRI rating', () => {
  it('fills appetite and band limits for a rising KRI', () => {
    const kri = normalizeKri({ t: 10, d: 'up' })

    expect(kri.a).toBe(8)
    expect(kri.b).toEqual([6, 8, 10, 12])
    expect(isKriValid(kri)).toBe(true)
  })

  it('mirrors the bands for a falling KRI', () => {
    expect(kriBandLimits({ a: 5, t: 4, d: 'down' })).toEqual([6, 5, 4, 3])
  })

  it('rates values into bands 0-4', () => {
    const kri = { a: 8, t: 10, d: 'up', b: [6, 8, 10, 12] }

    expect([5, 7, 9, 11, 13].map((value) => kriRating(kri, value))).toEqual([0, 1, 2, 3, 4])
  })

  it('gives the status of the latest value', () => {
    const kri = { a: 8, t: 10, d: 'up', b: [6, 8, 10, 12] }

    expect(kriStatus({ kri, kv: [5] })).toBe('Normal')
    expect(kriStatus({ kri, kv: [5, 9] })).toBe('Warning')
    expect(kriStatus({ kri, kv: [5, 11] })).toBe('Breach')
  })

  it('rejects appetite past tolerance', () => {
    expect(isKriValid({ a: 12, t: 10, d: 'up', b: [6, 8, 10, 12] })).toBe(false)
  })
})
