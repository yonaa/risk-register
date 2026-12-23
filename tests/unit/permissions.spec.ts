import { beforeEach, describe, expect, it } from 'vitest'
import { hasPermission, isInScope, registerState } from '@/entities/risk'
import { resetDemoState } from '../demo-state'

const actAs = (role: string) => {
  registerState.actas = registerState.users.find((user: any) => user.r === role).id
}

describe('role permissions', () => {
  beforeEach(resetDemoState)

  it('viewer can do nothing, admin only config', () => {
    actAs('view')
    expect(hasPermission('new')).toBe(false)

    actAs('admin')
    expect(hasPermission('conf')).toBe(true)
    expect(hasPermission('new')).toBe(false)
  })

  it('champion edits own-unit drafts only', () => {
    actAs('champ')
    const champion = registerState.users.find((user: any) => user.id === registerState.actas)
    const ownRisk = registerState.risks.find((risk: any) => isInScope(champion, risk))
    const otherRisk = registerState.risks.find((risk: any) => !isInScope(champion, risk))

    ownRisk.st = 'Draft'
    expect(hasPermission('risk', ownRisk.code)).toBe(true)

    ownRisk.st = 'Approved'
    expect(hasPermission('risk', ownRisk.code)).toBe(false)
    expect(hasPermission('mon', ownRisk.code)).toBe(true)
    expect(hasPermission('risk', otherRisk.code)).toBe(false)
    expect(hasPermission('conf')).toBe(false)
  })

  it('risk manager edits everything', () => {
    actAs('rm')

    expect(registerState.risks.every((risk: any) => hasPermission('risk', risk.code))).toBe(true)
    expect(hasPermission('risk', 'NOPE-01')).toBe(false)
  })
})
