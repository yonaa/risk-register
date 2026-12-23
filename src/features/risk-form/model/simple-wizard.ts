/**
 * Simple mode 4-step risk wizard: plain-language scales and the step titles.
 * Same data, calculations and submit rules as the Excel form; it only hides and regroups.
 */
import { viewState, probabilityMidpoint, logAudit } from '@/entities/risk'
import { markFormTouched } from './risk-form'

export const LIKELIHOOD_WORDS = ['Very rare|Sangat jarang', 'Rare|Jarang', 'Possible|Mungkin', 'Likely|Sering', 'Almost certain|Hampir pasti']

export const IMPACT_WORDS = ['Very small|Sangat kecil', 'Small|Kecil', 'Moderate|Sedang', 'Large|Besar', 'Very large|Sangat besar']

export const SIMPLE_STEPS = [
  'What is the risk?|Apa risikonya?',
  'How likely & how big?|Seberapa mungkin & seberapa besar?',
  'Who owns it & what is done?|Siapa pemiliknya & apa tindakannya?',
  'Summary|Ringkasan',
]

export function goToSimpleStep(stepIndex: number) {
  if (viewState.excelForm) {
    viewState.excelForm.st = stepIndex
  }
}

/** Likelihood button: P% moves to the level midpoint (P follows the %). */
export function setSimpleLikelihood(risk: any, field: 'pp' | 'rpp', level: number) {
  risk[field] = probabilityMidpoint(level)
  markFormTouched(field === 'pp' ? 'pk' : 'rk')
  logAudit('Set ' + (field === 'pp' ? 'P' : 'residual P'), risk.code + ' = ' + level)
}

/** Impact on the objective = the strategic dimension; the financial one comes from the Rp items. */
export function setSimpleImpact(risk: any, level: number) {
  risk.dm.str = level
  markFormTouched('ik')
}
