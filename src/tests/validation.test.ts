import { describe, expect, it } from 'vitest'
import { validateExpense } from '../utils/validation'
import type { FormValues } from '../utils/validation'

const ids = ['m1', 'm2', 'm3']
const today = '2026-04-01'
const valid: FormValues = {
  description: 'Lunch',
  amount: '100',
  paidBy: 'm1',
  date: today,
  category: 'Food',
  splitType: 'equal',
  selectedIds: ids,
  exactShares: {},
  percentShares: {},
}

function errorsFor(changes: Partial<FormValues>) {
  const result = validateExpense({ ...valid, ...changes }, ids, today)
  return result.ok ? {} : result.errors
}

describe('validateExpense', () => {
  it('returns the expense in paise when everything is valid', () => {
    expect(validateExpense(valid, ids, today)).toMatchObject({
      ok: true,
      expense: { amount: 10000 },
    })
  })

  it('checks the amount', () => {
    expect(errorsFor({ amount: '' }).amount).toBe('Amount is required')
    expect(errorsFor({ amount: '-5' }).amount).toBe('Amount must be more than ₹0')
    expect(errorsFor({ amount: '0' }).amount).toBe('Amount must be more than ₹0')
    expect(errorsFor({ amount: '1000000.01' }).amount).toBe('Amount must be at most ₹10,00,000')
    expect(errorsFor({ amount: '1000000' }).amount).toBeUndefined()
  })

  it('rejects long descriptions and future dates', () => {
    expect(errorsFor({ description: 'a'.repeat(61) }).description).toBeDefined()
    expect(errorsFor({ date: '2026-04-02' }).date).toBe('Date cannot be in the future')
  })

  it('shows how much is left or over for exact amounts', () => {
    const exact = (m1: string) => errorsFor({ splitType: 'exact', exactShares: { m1 } }).split

    expect(exact('87.50')).toBe('₹12.50 left to assign')
    expect(exact('101')).toBe('₹1.00 over the amount')
    expect(exact('100')).toBeUndefined()
  })

  it('needs percentages to add up to exactly 100', () => {
    const percent = (shares: Record<string, string>) =>
      errorsFor({ splitType: 'percent', percentShares: shares })

    expect(percent({ m1: '33.33', m2: '33.33', m3: '33.33' }).split).toBe('0.01% left to assign')
    expect(percent({ m1: '33.33', m2: '33.33', m3: '33.34' }).split).toBeUndefined()
    expect(percent({ m1: '101' }).shares?.m1).toBeDefined()
  })

  it('needs at least one member for an equal split', () => {
    expect(errorsFor({ selectedIds: [] }).split).toBe('Select at least one member')
  })
})
