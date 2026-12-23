/**
 * Repeatable lists on a risk (persisted keys stay short):
 * kris[] indicators (kris[0] = the monitored KRI, also kept as risk.kri), ctrls[] existing control ids,
 * ca[] root causes, fi[] / rfi[] gross inherent / residual financial impact items { d, a, cu: 'IDR' | 'USD' }.
 * Older saves had one kri object, one ctrl id string, one cause and a single rp / rrp amount.
 */
import { localize } from './localization'

export const emptyKri = () => ({ n: '', t: 0, u: '', d: 'up' })

/** Split numbered or line/semicolon separated text ("1) a 2) b", "a; b") into items. */
export function splitNumbered(text: any): string[] {
  const trimmedText = String(text || '').trim()
  const numberedItems = trimmedText
    .split(/(?:^|\s|;)\s*\d+[.)]\s+/)
    .map((item) => item.replace(/[;\s]+$/, '').trim())
    .filter(Boolean)

  if (numberedItems.length > 1 || /^\d+[.)]\s/.test(trimmedText)) {
    return numberedItems
  }

  return trimmedText.split(/\s*[\n;]\s*/).filter(Boolean)
}

/** "1) a\n2) b" for several items, the item itself for one (Excel cell text). */
export const numberedText = (items: string[]) => {
  if (items.length > 1) {
    return items.map((item, itemIndex) => itemIndex + 1 + ') ' + item).join('\n')
  }

  return items[0] || ''
}

/** Root causes as non-empty localized strings. */
export const causeList = (risk: any): string[] => (
  (risk.ca || []).map(localize).filter((cause: string) => String(cause).trim())
)

/** Normalise one risk in place to the list format; returns it. */
export function normalizeRisk(risk: any) {
  if (!Array.isArray(risk.kris)) {
    const hasKriObject = risk.kri && typeof risk.kri === 'object'
    risk.kris = [hasKriObject ? risk.kri : { ...emptyKri(), n: risk.kri || '' }]
  }

  if (!risk.kris.length) {
    risk.kris.push(emptyKri())
  }

  risk.kri = risk.kris[0]

  if (!Array.isArray(risk.ctrls)) {
    risk.ctrls = risk.ctrl ? [risk.ctrl] : []
  }

  delete risk.ctrl

  if (!Array.isArray(risk.ca)) {
    risk.ca = risk.ca && typeof risk.ca === 'object' ? [risk.ca] : splitNumbered(risk.ca)
  }

  if (!risk.ca.length) {
    risk.ca.push('')
  }

  if (!Array.isArray(risk.fi)) {
    risk.fi = [{ d: '', a: +risk.rp || 0, cu: 'IDR' }]
  }

  if (!Array.isArray(risk.rfi)) {
    risk.rfi = [{ d: '', a: +risk.rrp || 0, cu: 'IDR' }]
  }

  return risk
}
