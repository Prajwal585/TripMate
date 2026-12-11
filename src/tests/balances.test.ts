import { describe, expect, it } from 'vitest'
import sampleData from '../data/sample-data.json'
import { calculateBalances, describeBalance } from '../utils/balances'
import { getSampleExpenses } from '../utils/storage'

describe('balances', () => {
  it('calculates the sample data, and the balances add up to zero', () => {
    const balances = calculateBalances(sampleData.members, getSampleExpenses())

    expect(balances).toEqual({
      m1: 1855420,
      m2: -369578,
      m3: 55408,
      m4: -811250,
      m5: -730000,
    })
    expect(Object.values(balances).reduce((total, value) => total + value, 0)).toBe(0)
  })

  it('works when the payer is not part of the split', () => {
    const balances = calculateBalances(sampleData.members, [
      {
        id: 'x',
        description: 'Groceries',
        amount: 500,
        paidBy: 'm1',
        date: '2026-03-14',
        category: 'Food',
        split: { type: 'equal', memberIds: ['m2'] },
      },
    ])

    expect(balances).toMatchObject({ m1: 500, m2: -500, m3: 0 })
  })

  it('describes a balance in words', () => {
    expect(describeBalance(100)).toBe('gets back ₹1.00')
    expect(describeBalance(-100)).toBe('owes ₹1.00')
    expect(describeBalance(0)).toBe('settled up')
  })
})
