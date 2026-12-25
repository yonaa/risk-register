import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { LimitChart } from '@/shared/ui'

const props = {
  id: 'test', label: 'Late deliveries', values: [28, null, 33], months: ['Jan', 'Feb', 'Mar'], unit: '%',
  tolerance: 20, appetite: 10, language: 'en', toleranceName: 'Tolerance', appetiteName: 'Appetite',
}

describe('LimitChart', () => {
  it('reads the last month against the tolerance and draws both limits', () => {
    const wrapper = mount(LimitChart, { props })

    expect(wrapper.find('[role=slider]').attributes('aria-valuetext')).toBe('Mar, 33 %, tolerance 20')
    expect(wrapper.find('.rb-dn').text()).toBe('▲ 13')
    expect(wrapper.findAll('path.rf')).toHaveLength(2)
    expect(wrapper.find('.limit-key').text()).toContain('Appetite 10')
  })

  it('marks a high value as good when the limits are minimums', () => {
    const wrapper = mount(LimitChart, { props: { ...props, id: 'test-high', higherIsBetter: true } })

    expect(wrapper.find('.rb-up').exists()).toBe(true)
  })
})
