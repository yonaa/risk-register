import { registerState, viewState } from './risk.model'
import { localeCode, translate } from './localization'
import { currentUser } from './lookups'

/** Add an audit log entry (keeps the newest 300). */
export const logAudit = (action: string, detail: string) => {
  registerState.audit.unshift({
    at: Date.now(),
    t: new Date().toLocaleString(localeCode()),
    u: currentUser().n,
    a: action,
    d: detail,
  })

  registerState.audit.length = Math.min(registerState.audit.length, 300)
}

export function toast(message: string) {
  const toastId = crypto.randomUUID()
  viewState.toasts.push({ id: toastId, m: message })

  setTimeout(() => {
    viewState.toasts = viewState.toasts.filter((shownToast: any) => shownToast.id !== toastId)
  }, 2600)
}

/** Copy to clipboard; when the browser refuses, App.vue shows the text in a dialog to copy by hand. */
export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(translate('copied'))
  } catch {
    viewState.copyText = text
  }
}

/** Tab-separated text for pasting into Excel. */
export const toTsv = (headers: any[], rows: any[][]) => [headers, ...rows]
  .map((row) => row.map((cell) => String(cell ?? '').replace(/[\t\n]/g, ' ')).join('\t'))
  .join('\n')
