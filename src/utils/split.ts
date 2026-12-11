import type { Split } from '../types'

/*
 * Rounding rule: every share is first rounded DOWN to a whole paisa.
 * The leftover paise are then given out one at a time, in member-list order
 * (m1, m2, ...), to the members taking part.
 */

/** 60 -> 6000, 33.33 -> 3333 (hundredths of a percent, always a whole number) */
export function percentToHundredths(percent: number): number {
  return Math.round(percent * 100)
}

/** Ids of the people who take part in a split, in member-list order */
export function getParticipants(split: Split, memberOrder: string[]): string[] {
  if (split.type === 'equal') {
    return memberOrder.filter((id) => split.memberIds.includes(id))
  }
  return memberOrder.filter((id) => (split.shares[id] ?? 0) > 0)
}

function addLeftover(
  shares: Record<string, number>,
  participants: string[],
  amount: number,
): Record<string, number> {
  let leftover = amount - Object.values(shares).reduce((sum, share) => sum + share, 0)
  const result = { ...shares }

  for (const id of participants) {
    if (leftover <= 0) break
    result[id] = (result[id] ?? 0) + 1
    leftover -= 1
  }
  return result
}

/** How many paise each participant owes for one expense */
export function calculateShares(
  amount: number,
  split: Split,
  memberOrder: string[],
): Record<string, number> {
  const participants = getParticipants(split, memberOrder)
  const shares: Record<string, number> = {}

  switch (split.type) {
    case 'exact':
      for (const id of participants) shares[id] = split.shares[id] ?? 0
      return shares

    case 'equal': {
      const count = participants.length
      for (const id of participants) shares[id] = (amount - (amount % count)) / count
      return addLeftover(shares, participants, amount)
    }

    case 'percent':
      for (const id of participants) {
        // 10000 hundredths = 100%
        const product = amount * percentToHundredths(split.shares[id] ?? 0)
        shares[id] = (product - (product % 10000)) / 10000
      }
      return addLeftover(shares, participants, amount)
  }
}
