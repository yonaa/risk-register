/**
 * State and rules of the open risk form (viewState.excelForm), shared by the form page (default)
 * and the one-popup layout (switch under Risk criteria › Advanced).
 */
import { registerState, viewState, translate, pickLanguage, localize, objectiveById, isAboveAppetite, hasPermission, toast, logAudit, probabilityMidpoint, rupiahMidpoint, currentRisk, isQuickRegisterLayout, isSimpleMode, isFormOnPage, createRisk, causeList, emptyKri } from '@/entities/risk'
import { router } from '@/shared/lib'
import { openRegister, createRegisterDraft, nextRiskCode, findOrCreateObjective, requiredMessage } from './register'

/** "+ Register risk" buttons: the form with an empty draft, or the quick register popup in that layout. */
export const addRisk = () => (isQuickRegisterLayout() && !isSimpleMode() ? openRegister() : openExcelForm())

/**
 * New risk: creates an empty Draft right away so the whole form edits a real risk; Cancel removes it again.
 * No library prefill (objective, event, causes, KRI, controls, actions stay empty); only scale defaults P3 → P2.
 */
export function openExcelForm() {
  if (!hasPermission('new')) {
    toast(translate('noPerm'))
    return
  }

  leaveExcelForm()

  const draft = createRegisterDraft()
  const code = nextRiskCode(draft.u)
  const { objective, isNew } = findOrCreateObjective(draft.u, draft.obj)

  const risk: any = createRisk(code, draft.u, objective.id, 'Threat', draft.cat, draft.ev, [''], draft.qi, emptyKri(), null, 3, { fin: 3 }, probabilityMidpoint(3), rupiahMidpoint(3), 2, 2, probabilityMidpoint(2), rupiahMidpoint(2), 9, 'Draft', [], [0, 0, 0, 0, 0, 0])

  Object.assign(risk, { owner: '', pos: '', hp: '', em: '', done: '', rv: '', nrv: '', lib: draft.lib, ctrls: [], acts: [], fi: [], rfi: [] })
  registerState.risks.push(risk)

  viewState.editCode = code
  viewState.error = ''
  viewState.excelForm = { code, nw: 1, no: isNew ? objective.id : null, ask: 0, err: null }
  viewState.step = 0
  logAudit('Open risk form', code)

  if (isFormOnPage()) {
    router.push('/input')
  }
}

/** Remove the unsaved new Draft (and its objective if nothing else uses it). */
export function discardExcelForm() {
  const form = viewState.excelForm

  registerState.risks = registerState.risks.filter((risk: any) => risk.code !== form.code)

  const objectiveUnused = !registerState.risks.some((risk: any) => risk.o === form.no)

  if (form.no && objectiveUnused) {
    registerState.objs = registerState.objs.filter((objective: any) => objective.id !== form.no)
  }

  logAudit('Discard new risk', form.code)
  viewState.excelForm = null
}

/** Leaving the form page: an untouched new draft is removed, one with content stays as a draft. */
export function leaveExcelForm() {
  const form = viewState.excelForm
  const risk = form && registerState.risks.find((candidate: any) => candidate.code === form.code)

  if (form?.nw && risk) {
    const hasContent = localize(risk.ev).trim() || causeList(risk).length || localize(objectiveById(risk.o)?.n).trim()

    if (!hasContent) {
      return discardExcelForm()
    }

    toast(pickLanguage(`${risk.code} kept as a draft|${risk.code} disimpan sebagai draf`))
  }

  viewState.excelForm = null
}

/** Close; a new risk first asks (in-dialog bar), edits to an existing risk are already saved. */
export function closeExcelForm() {
  const form = viewState.excelForm

  if (!form) {
    return
  }

  if (form.nw) {
    if (!form.ask) {
      form.ask = 1
      return
    }

    return discardExcelForm()
  }

  viewState.excelForm = null
}

export function validateExcelForm(risk: any, isSubmit: boolean) {
  const errors: string[] = []
  const isIndonesian = registerState.lang === 'id'
  const requiredFields = [['ev', 'event'], ['ca', 'cause'], ['owner', 'owner']]

  for (const [field, labelKey] of requiredFields) {
    const isMissing = field === 'ca' ? !causeList(risk).length : !localize(risk[field]).trim()

    if (isMissing) {
      errors.push(requiredMessage(labelKey))
    }
  }

  const objectiveText = localize(objectiveById(risk.o)?.n).trim()

  if (!objectiveText) {
    errors.push(requiredMessage('objective'))
  } else if (!/\d/.test(objectiveText)) {
    errors.push(translate('measurable'))
  }

  if (risk.em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(risk.em)) {
    errors.push(isIndonesian ? 'E-mail pemilik tidak valid' : 'Owner e-mail is not valid')
  }

  const hasTreatmentAction = risk.acts.some(
    (action: any) => action.k !== 'ctl' && localize(action.n).trim(),
  )

  if (isSubmit && isAboveAppetite(risk) && !hasTreatmentAction) {
    errors.push(isIndonesian ? 'Di atas selera: tambahkan minimal satu aksi penanganan' : 'Above appetite: add at least one treatment action')
  }

  return errors
}

/** Save draft (isSubmit = false) or submit for approval; then show the risk page. */
export function saveExcelForm(isSubmit: boolean) {
  const form = viewState.excelForm
  const risk = currentRisk()
  const errors = validateExcelForm(risk, isSubmit)

  if (errors.length) {
    form.err = errors
    form.ask = 0
    return false
  }

  if (isSubmit && (risk.st === 'Draft' || risk.st === 'Returned')) {
    risk.st = 'Submitted'
    logAudit('Submit', risk.code)
  } else {
    logAudit('Save risk', risk.code)
  }

  viewState.excelForm = null
  toast(risk.code + ' ' + (isSubmit ? '→ ' + translate('Submitted') : translate('regDone')))
  router.push('/detail/' + encodeURIComponent(risk.code))

  return true
}
