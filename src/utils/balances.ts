import type { Expense, Member } from '../types'
import { formatINR } from './money'
import { calculateShares } from './split'

/** Balance = paid - own share. Positive means the member gets money back. */
export function calculateBalances(
  members: Member[],
  expenses: Expense[],
): Record<string, number> {
  const memberOrder = members.map((member) => member.id)
  const balances: Record<string, number> = {}
  for (const id of memberOrder) balances[id] = 0

  for (const expense of expenses) {
    balances[expense.paidBy] = (balances[expense.paidBy] ?? 0) + expense.amount

    const shares = calculateShares(expense.amount, expense.split, memberOrder)
    for (const [id, share] of Object.entries(shares)) {
      balances[id] = (balances[id] ?? 0) - share
    }
  }
  return balances
}

export function describeBalance(balance: number): string {
  if (balance > 0) return `gets back ${formatINR(balance)}`
  if (balance < 0) return `owes ${formatINR(-balance)}`
  return 'settled up'
}
