import { DICTIONARY } from '@/shared/config'
import { registerState } from './risk.model'

const isIndonesian = () => registerState.lang === 'id'

/** Translate an i18n key ("English|Indonesia" entry) and fill `{name}` placeholders. */
export const translate = (key: string, placeholders?: Record<string, any>) => {
  const entry = (DICTIONARY as any)[key]
  let text = entry ? entry.split('|')[isIndonesian() ? 1 : 0] : key

  if (placeholders) {
    for (const name in placeholders) {
      text = text.split('{' + name + '}').join(placeholders[name])
    }
  }

  return text
}

/** Bilingual value: {en,id} object or plain string. */
export const localize = (value: any): string => {
  if (value && typeof value === 'object') {
    return value[registerState.lang] ?? value.en
  }

  return value ?? ''
}

/** Pick by language from "English|Indonesia". */
export const pickLanguage = (text: string) => {
  const [english, indonesian] = text.split('|')

  return isIndonesian() ? (indonesian ?? english) : english
}

/** Glossary term for treatment actions. */
export const treatmentTerm = () => {
  if (registerState.gloss === 'mitigation') {
    return isIndonesian() ? 'Mitigasi' : 'Mitigation'
  }

  return isIndonesian() ? 'Penanganan' : 'Treatment'
}

export const localeCode = () => isIndonesian() ? 'id-ID' : 'en-US'

/** Rupiah in millions below 1 B, otherwise in billions. */
export const formatRupiahShort = (amount: number) => {
  if (Math.abs(amount) < 1e9) {
    return 'Rp ' + Math.round(amount / 1e6).toLocaleString(localeCode()) + (isIndonesian() ? ' Jt' : ' M')
  }

  const billions = (amount / 1e9).toLocaleString(localeCode(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  return 'Rp ' + billions + (isIndonesian() ? ' M' : ' B')
}

export const formatRupiahFull = (amount: number) => 'Rp ' + Math.round(amount).toLocaleString(localeCode())

export const ROLES: Record<string, string> = {
  rm: 'Risk Manager (central)|Manajer Risiko (pusat)',
  champ: 'Risk Champion|Risk Champion',
  owner: 'Risk Owner|Pemilik Risiko',
  admin: 'Administrator|Administrator',
  view: 'Viewer (board)|Pembaca (direksi)',
}

export const roleName = (roleKey: string) => ROLES[roleKey].split('|')[isIndonesian() ? 1 : 0]
