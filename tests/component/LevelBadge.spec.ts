import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { LevelBadge } from '@/entities/risk'

describe('LevelBadge', () => {
  it('shows the level name for the score', () => {
    const wrapper = mount(LevelBadge, { props: { score: 20 } })

    expect(wrapper.text()).toBe('Very high')
  })

  it('uses the level colour', () => {
    const wrapper = mount(LevelBadge, { props: { score: 1 } })

    expect(wrapper.attributes('style')).toContain('color')
  })
})
