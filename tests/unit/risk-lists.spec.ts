import { describe, expect, it } from 'vitest'
import { causeList, normalizeRisk, numberedText, splitNumbered } from '@/entities/risk'

describe('repeatable risk lists', () => {
  it('normalises an old single-value save to lists', () => {
    const kri = { n: 'Downtime', t: 4, u: 'h', d: 'up' }
    const risk: any = normalizeRisk({ kri, ctrl: 'C1', ca: 'Old cause', rp: 5e9, rrp: 1e9 })

    expect(risk.kris).toEqual([kri])
    expect(risk.kri).toBe(risk.kris[0])
    expect(risk.ctrls).toEqual(['C1'])
    expect(risk).not.toHaveProperty('ctrl')
    expect(risk.ca).toEqual(['Old cause'])
    expect(risk.fi).toEqual([{ d: '', a: 5e9, cu: 'IDR' }])
    expect(risk.rfi).toEqual([{ d: '', a: 1e9, cu: 'IDR' }])
  })

  it('keeps lists that are already there and adds one empty cause / KRI when missing', () => {
    const risk: any = normalizeRisk({ kris: [], ctrls: [], ca: [], fi: [], rfi: [] })

    expect(risk.kris).toHaveLength(1)
    expect(risk.ca).toEqual([''])
    expect(risk.ctrls).toEqual([])
    expect(risk.fi).toEqual([])
  })

  it('splits numbered Excel cells and joins them back', () => {
    expect(splitNumbered('1) Pipe leak 2) Late permit')).toEqual(['Pipe leak', 'Late permit'])
    expect(splitNumbered('1. One\n2. Two')).toEqual(['One', 'Two'])
    expect(splitNumbered('a; b')).toEqual(['a', 'b'])
    expect(splitNumbered('')).toEqual([])
    expect(numberedText(['a', 'b'])).toBe('1) a\n2) b')
    expect(numberedText(['only'])).toBe('only')
    expect(splitNumbered(numberedText(['x', 'y', 'z']))).toEqual(['x', 'y', 'z'])
  })

  it('lists only non-empty causes', () => {
    expect(causeList({ ca: ['', 'Real cause', { en: 'Bilingual', id: 'Dwibahasa' }] })).toEqual(['Real cause', 'Bilingual'])
  })
})
