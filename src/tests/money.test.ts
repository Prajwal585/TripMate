import { describe, expect, it } from 'vitest'
import { formatINR, parseHundredths } from '../utils/money'

describe('money', () => {
  it('turns rupee text into paise', () => {
    expect(parseHundredths('1250.50')).toBe(125050)
    expect(parseHundredths('1250.5')).toBe(125050)
    expect(parseHundredths('0.29')).toBe(29)
    expect(parseHundredths('100')).toBe(10000)
  })

  it('rejects text that is not a valid amount', () => {
    expect(parseHundredths('')).toBeNull()
    expect(parseHundredths('-5')).toBeNull()
    expect(parseHundredths('1.234')).toBeNull()
    expect(parseHundredths('1e3')).toBeNull()
  })

  it('formats paise in the Indian style', () => {
    expect(formatINR(10000000)).toBe('₹1,00,000.00')
    expect(formatINR(125005)).toBe('₹1,250.05')
    expect(formatINR(0)).toBe('₹0.00')
  })
})
