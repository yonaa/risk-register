import { beforeEach, describe, expect, it } from 'vitest'
import { holdingRows, myTasks, registerState } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

const actAs = (role: string) => {
  registerState.actas = registerState.users.find((user: any) => user.r === role).id
}

describe('my tasks', () => {
  beforeEach(resetDemoState)

  it('has no list for viewers and one setup task for admins', () => {
    actAs('view')
    expect(myTasks()).toBeNull()

    actAs('admin')
    expect(myTasks()).toEqual([{ txt: expect.any(String), pg: 'org' }])
  })

  it('asks the risk manager to review submitted risks', () => {
    actAs('rm')
    registerState.risks[0].st = 'Submitted'

    expect(myTasks()).toContainEqual(expect.objectContaining({ code: registerState.risks[0].code, pg: 'approval' }))
  })
})

describe('holding rows', () => {
  beforeEach(resetDemoState)

  it('lists every risk of the company, grouped by unit, with its own appetite', () => {
    const rows = holdingRows()

    expect(rows).toHaveLength(registerState.risks.length)
    expect(new Set(rows.map((row) => row.e))).toEqual(new Set(['WH', 'CD', 'QF', 'SA', 'PL', 'FN', 'IT', 'HR', 'PR', 'LG']))
    expect(rows.every((row) => row.live)).toBe(true)
  })
})
