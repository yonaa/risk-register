/**
 * Role permissions, one gate.
 * view = read only (no input UI at all); admin = config only;
 * champ/owner = create + edit own unit subtree while Draft/Returned + monitoring; rm = everything.
 */
import { registerState } from './risk.model'
import { currentUser, unitById } from './lookups'

// ponytail: "Acting as" is a demo switch, real auth must enforce the same rules server side

/** The risk's unit sits inside the user's scope unit (walks up the org tree). */
export const isInScope = (user: any, risk: any) => {
  let orgUnit = unitById(risk.u)

  while (orgUnit) {
    if (orgUnit.id === user.s) {
      return true
    }

    orgUnit = unitById(orgUnit.p)
  }

  return false
}

export type PermissionKind = 'new' | 'risk' | 'mon' | 'conf'

/** new = create risks, risk = edit a risk, mon = monitoring input, conf = configuration. */
export function hasPermission(kind: PermissionKind, riskCode?: string) {
  const user = currentUser()
  const userRole = user.r

  if (userRole === 'view') {
    return false
  }

  if (kind === 'conf') {
    return userRole === 'rm' || userRole === 'admin'
  }

  if (userRole === 'admin') {
    return false
  }

  if (kind === 'new') {
    return true
  }

  const risk = registerState.risks.find((candidate: any) => candidate.code === riskCode)

  if (!risk) {
    return false
  }

  if (userRole === 'rm') {
    return true
  }

  if (!isInScope(user, risk)) {
    return false
  }

  return kind === 'mon' || risk.st === 'Draft' || risk.st === 'Returned'
}
