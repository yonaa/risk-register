import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { RiskMatrix } from '@/entities/risk'

describe('RiskMatrix', () => {
  it('shows only the count in a cell and lists its risks on click', async () => {
    const wrapper = mount(RiskMatrix, {
      global: { plugins: [createPinia()] },
      props: {
        risksInCell: (probability: number, impact: number) => probability === 5 && impact === 5 ? [{ code: 'TI-01' }, { code: 'MK-02' }] : [],
      },
    })

    const cells = wrapper.findAll('button.c')
    expect(cells).toHaveLength(25)
    const fullCell = cells.find((cell) => cell.text() === '2')!
    expect(fullCell.text()).not.toContain('TI-01')
    expect(cells.filter((cell) => cell.text() !== '')).toHaveLength(1)

    await fullCell.trigger('click')
    expect(wrapper.find('.hml').exists()).toBe(true)
    expect(fullCell.attributes('aria-pressed')).toBe('true')
  })

  it('shows scores and marks the selected cell when no risks are given', () => {
    const wrapper = mount(RiskMatrix, {
      global: { plugins: [createPinia()] },
      props: { selectedCell: [5, 5] as [number, number] },
    })

    expect(wrapper.findAll('div.c')).toHaveLength(25)
    expect(wrapper.find('.c.sel').text()).toBe('25')
  })
})
