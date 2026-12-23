import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { RiskMarkerMatrix } from '@/entities/risk'

const inherent = { probability: 4, impact: 4, label: 'Inherent 16' }
const residual = { probability: 2, impact: 3, label: 'Residual 6' }

describe('RiskMarkerMatrix', () => {
  it('places Inherent and Residual markers, draws the treatment arrow and outlines cells within appetite', async () => {
    const wrapper = mount(RiskMarkerMatrix, {
      global: { plugins: [createPinia()] },
      props: { inherent, residual, appetite: 6 },
      attachTo: document.body,
    })
    await flushPromises()

    expect(wrapper.find('.mkI').text()).toBe('Inherent 16')
    expect(wrapper.find('.mkR').text()).toBe('Residual 6')
    expect(wrapper.find('svg.ar line').exists()).toBe(true)

    const withinAppetite = [1, 2, 3, 4, 5].flatMap((probability) => [1, 2, 3, 4, 5].map((impact) => probability * impact)).filter((score) => score <= 6)
    expect(wrapper.findAll('.c.tg')).toHaveLength(withinAppetite.length)
    wrapper.unmount()
  })

  it('stays empty with a hint until P and I are chosen (risk form)', () => {
    const wrapper = mount(RiskMarkerMatrix, {
      global: { plugins: [createPinia()] },
      props: { inherent: null, residual: null, filled: true, emptyHint: 'Pick P and I' },
    })

    expect(wrapper.find('[data-fmh]').text()).toBe('Pick P and I')
    expect(wrapper.find('.mkI').exists()).toBe(false)
    expect(wrapper.find('svg.ar').exists()).toBe(false)
  })

  it('draws no arrow when inherent and residual share a cell', async () => {
    const wrapper = mount(RiskMarkerMatrix, {
      global: { plugins: [createPinia()] },
      props: { inherent, residual: { ...inherent, label: 'Residual 16' } },
    })
    await flushPromises()

    expect(wrapper.find('svg.ar').exists()).toBe(false)
  })
})
