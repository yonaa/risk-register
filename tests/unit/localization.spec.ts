import { beforeEach, describe, expect, it } from 'vitest'
import { formatRupiahShort, localize, pickLanguage, registerState, translate, treatmentTerm } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

describe('localization', () => {
  beforeEach(resetDemoState)

  it('translates keys and placeholders per language', () => {
    expect(translate('missing-key')).toBe('missing-key')
    expect(translate('tkKri', { m: 'Jun' })).toContain('Jun')

    registerState.lang = 'id'
    expect(localize({ en: 'Risk', id: 'Risiko' })).toBe('Risiko')
    expect(pickLanguage('Risk|Risiko')).toBe('Risiko')
    expect(treatmentTerm()).toBe('Penanganan')
  })

  it('formats rupiah in millions and billions', () => {
    expect(formatRupiahShort(5e8)).toBe('Rp 500 M')
    expect(formatRupiahShort(2.5e9)).toBe('Rp 2.5 B')
  })
})
