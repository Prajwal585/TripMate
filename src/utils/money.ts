// All money is handled as whole paise (₹1 = 100 paise).

/**
 * Turns text such as "1250.5" into hundredths (125050) without float maths.
 * Used for rupees (gives paise) and for percentages.
 * Returns null if the text is not a positive number with at most 2 decimals.
 */
export function parseHundredths(text: string): number | null {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim())
  if (!match) return null

  const whole = Number(match[1])
  const decimals = Number((match[2] ?? '').padEnd(2, '0'))
  return whole * 100 + decimals
}

/** 3333 -> "33.33", 1000 -> "10" */
export function formatHundredths(value: number): string {
  const decimals = value % 100
  const whole = (value - decimals) / 100
  if (decimals === 0) return String(whole)
  return `${whole}.${String(decimals).padStart(2, '0')}`
}

/** 10000000 -> "₹1,00,000.00" */
export function formatINR(paise: number): string {
  const sign = paise < 0 ? '-' : ''
  const absolute = Math.abs(paise)
  const remainder = absolute % 100
  const rupees = (absolute - remainder) / 100 // always an exact integer

  return `${sign}₹${rupees.toLocaleString('en-IN')}.${String(remainder).padStart(2, '0')}`
}
