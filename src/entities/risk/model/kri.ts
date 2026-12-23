/**
 * KRI: risk appetite (a) and tolerance (t), rated in 5 bands L, LTM, M, MTH, H.
 * A KRI object keeps the persisted keys: n name, t tolerance, a appetite, d direction ('up' | 'down'), b band limits.
 */

export const RATING_BANDS = ['L', 'LTM', 'M', 'MTH', 'H']

export const RATING_BAND_COLORS = [
  'var(--ok)',
  'color-mix(in srgb,var(--ok),var(--warn))',
  'var(--warn)',
  'color-mix(in srgb,var(--warn),var(--err))',
  'var(--err)',
]

const roundToThreeDigits = (value: number) => +(+value).toPrecision(3)

/** Default band limits around appetite and tolerance. */
export const kriBandLimits = (kri: any) => {
  const appetite = +kri.a
  const tolerance = +kri.t
  const bandWidth = Math.abs(tolerance - appetite) || Math.abs(tolerance) * 0.2 || 1

  if (kri.d !== 'down') {
    return [roundToThreeDigits(Math.max(0, appetite - bandWidth)), appetite, tolerance, roundToThreeDigits(tolerance + bandWidth)]
  }

  return [roundToThreeDigits(appetite + bandWidth), appetite, tolerance, roundToThreeDigits(Math.max(0, tolerance - bandWidth))]
}

/** Normalise a KRI in place: fills appetite + band limits when missing. */
export const normalizeKri = (kri: any) => {
  if (kri.a == null) {
    kri.a = roundToThreeDigits(kri.d === 'down' ? kri.t * 1.1 : kri.t * 0.8)
  }

  if (!kri.b || kri.b.length !== 4) {
    kri.b = kriBandLimits(kri)
  }

  return kri
}

/** Rating band index (0-4) of a KRI value. */
export const kriRating = (kri: any, value: number) => {
  normalizeKri(kri)

  const isRising = kri.d !== 'down'
  let bandIndex = 0

  while (bandIndex < 4 && (isRising ? value > kri.b[bandIndex] : value < kri.b[bandIndex])) {
    bandIndex++
  }

  return bandIndex
}

/** Appetite sits on the safe side of tolerance and band limits run in order. */
export const isKriValid = (kri: any) => {
  const isRising = kri.d !== 'down'
  const appetiteFitsTolerance = isRising ? kri.a <= kri.t : kri.a >= kri.t

  return appetiteFitsTolerance && kri.b.every((limit: number, limitIndex: number) => {
    if (!limitIndex) {
      return true
    }

    return isRising ? limit >= kri.b[limitIndex - 1] : limit <= kri.b[limitIndex - 1]
  })
}

/** Status of a risk's latest KRI value. */
export const kriStatus = (risk: any) => {
  const bandIndex = kriRating(risk.kri, risk.kv[risk.kv.length - 1])

  if (bandIndex >= 3) return 'Breach'
  if (bandIndex === 2) return 'Warning'

  return 'Normal'
}

export const STATUS_COLORS: Record<string, string> = { Normal: 'var(--ok)', Warning: 'var(--warn)', Breach: 'var(--err)' }

export const APPROVAL_COLORS: Record<string, string> = {
  Draft: 'var(--dim)',
  Submitted: 'var(--warn)',
  Reviewed: 'var(--pri-s)',
  Approved: 'var(--ok)',
  Returned: 'var(--err)',
}
