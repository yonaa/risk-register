import { router } from '@/shared/lib'
import { registerState, viewState } from './risk.model'
import { localize } from './localization'
import { hasPermission } from './permissions'
import { toast } from './audit'
import { isSimpleMode } from './interface-mode'

/** Sidebar groups: [group i18n key, [page, icon][]]. */
export const NAVIGATION: [string, [string, string][]][] = [
  ['proc', [['dashboard', 'layout-dashboard'], ['register', 'list-checks'], ['input', 'file-pen'], ['treatment', 'shield-check'], ['kri', 'activity'], ['toprisk', 'flame'], ['approval', 'stamp']]],
  ['mon', [['holding', 'network'], ['profile', 'grid-3x3'], ['residual', 'trending-down'], ['appetite', 'gauge'], ['reports', 'file-text']]],
  ['conf', [['org', 'building-2'], ['criteria', 'sliders-horizontal'], ['btr', 'landmark'], ['controls', 'library'], ['library', 'book-open'], ['users', 'users'], ['audit', 'history'], ['io', 'arrow-left-right']]],
]

/** Input form layout: Excel popup (default) or the previous register popup + 8-step wizard. Per browser (registerState.form). */
export const isExcelLayout = () => registerState.form !== 'wizard'

export const isNavHidden = (page: string) => page === 'input' && (!hasPermission('new') || isExcelLayout())

export const navigateTo = (page: string) => router.push('/' + page)

/** Any risk link: read-only detail page; other-entity codes only toast. */
export function openRisk(riskCode: string) {
  if (registerState.risks.some((risk: any) => risk.code === riskCode)) {
    router.push('/detail/' + encodeURIComponent(riskCode))
    return
  }

  toast((registerState.lang === 'id' ? 'Risiko entitas lain, hanya baca: ' : 'Other entity risk, read only: ') + riskCode)
}

/** Open the risk form (Excel popup, or the Assess wizard in the previous layout); in the wizard a freshly registered risk (P1, no actions) starts at step 3. */
export function editRisk(riskCode: string) {
  viewState.editCode = riskCode
  viewState.error = ''

  if (isExcelLayout() || isSimpleMode()) {
    viewState.excelForm = { code: riskCode, nw: 0, no: null, ask: 0, err: null }
    return
  }

  const editedRisk = registerState.risks.find((risk: any) => risk.code === riskCode)
  const isFreshlyRegistered = editedRisk && localize(editedRisk.ev).trim() && editedRisk.P === 1 && !editedRisk.acts.length
  viewState.step = isFreshlyRegistered ? 2 : 0

  navigateTo('input')
}

/** The risk open in the form. */
export const currentRisk = () => registerState.risks.find((risk: any) => risk.code === viewState.editCode)
