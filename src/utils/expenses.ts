import { CATEGORIES } from '../types'
import type { Category, Expense, Split } from '../types'
import { getParticipants } from './split'

export type CategoryFilter = Category | 'All'

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value)
}

export function filterByCategory(expenses: Expense[], filter: CategoryFilter): Expense[] {
  if (filter === 'All') return expenses
  return expenses.filter((expense) => expense.category === filter)
}

/** Newest date first. Returns a copy because Redux state must not be changed. */
export function sortByNewest(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => b.date.localeCompare(a.date))
}

export function getTotal(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amount, 0)
}

const SPLIT_LABELS: Record<Split['type'], string> = {
  equal: 'Equally',
  exact: 'Exact amounts',
  percent: 'Percentages',
}

/** For example "Equally, 4 people" */
export function describeSplit(split: Split, memberOrder: string[]): string {
  const count = getParticipants(split, memberOrder).length
  return `${SPLIT_LABELS[split.type]}, ${count} ${count === 1 ? 'person' : 'people'}`
}
