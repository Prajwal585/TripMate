import { describe, expect, it } from 'vitest'
import type { Split } from '../types'
import { calculateShares } from '../utils/split'

const ids = ['m1', 'm2', 'm3', 'm4', 'm5']
const sum = (shares: Record<string, number>) =>
  Object.values(shares).reduce((total, share) => total + share, 0)

describe('calculateShares', () => {
  it('splits ₹100 equally between 3 people', () => {
    const shares = calculateShares(10000, { type: 'equal', memberIds: ['m3', 'm1', 'm2'] }, ids)

    // The extra paisa goes to the first member in the member list
    expect(shares).toEqual({ m1: 3334, m2: 3333, m3: 3333 })
  })

  it('never loses or creates a paisa in an equal split', () => {
    for (let amount = 1; amount <= 500; amount += 1) {
      for (let people = 1; people <= ids.length; people += 1) {
        const split: Split = { type: 'equal', memberIds: ids.slice(0, people) }
        expect(sum(calculateShares(amount, split, ids))).toBe(amount)
      }
    }
  })

  it('gives out leftover paise in a percentage split', () => {
    const shares = calculateShares(
      149999,
      { type: 'percent', shares: { m1: 33.33, m2: 33.33, m3: 33.34 } },
      ids,
    )

    expect(shares).toEqual({ m1: 49995, m2: 49995, m3: 50009 })
  })

  it('gives nothing to a member with 0%', () => {
    const shares = calculateShares(
      101,
      { type: 'percent', shares: { m1: 0, m2: 50, m3: 50 } },
      ids,
    )

    expect(shares).toEqual({ m2: 51, m3: 50 })
  })

  it('keeps exact amounts as they are', () => {
    const shares = calculateShares(300, { type: 'exact', shares: { m4: 100, m5: 200 } }, ids)

    expect(shares).toEqual({ m4: 100, m5: 200 })
  })
})
