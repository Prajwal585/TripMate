import sampleData from '../data/sample-data.json'
import type { Expense, Split } from '../types'
import { isValidDate } from './date'
import { isCategory } from './expenses'
import { percentToHundredths } from './split'

export const STORAGE_KEY = 'tripmate-expenses'

// Saved data can be anything, so we start from "unknown" and check every field.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMemberId(value: unknown): value is string {
  return sampleData.members.some((member) => member.id === value)
}

function parseShares(value: unknown): Record<string, number> | null {
  if (!isObject(value)) return null

  const shares: Record<string, number> = {}
  for (const [id, share] of Object.entries(value)) {
    if (!isMemberId(id) || typeof share !== 'number' || !(share >= 0)) return null
    shares[id] = share
  }
  return shares
}

function parseSplit(value: unknown, amount: number): Split | null {
  if (!isObject(value)) return null

  if (value.type === 'equal') {
    const ids = value.memberIds
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isMemberId)) return null
    return { type: 'equal', memberIds: ids }
  }

  const shares = parseShares(value.shares)
  if (!shares) return null
  const numbers = Object.values(shares)

  if (value.type === 'exact') {
    const total = numbers.reduce((sum, share) => sum + share, 0)
    return numbers.every(Number.isInteger) && total === amount
      ? { type: 'exact', shares }
      : null
  }

  if (value.type === 'percent') {
    const total = numbers.reduce((sum, share) => sum + percentToHundredths(share), 0)
    return total === 10_000 ? { type: 'percent', shares } : null
  }

  return null
}

function parseExpense(value: unknown): Expense | null {
  if (!isObject(value)) return null
  const { id, description, amount, paidBy, date, category } = value

  if (typeof id !== 'string' || typeof description !== 'string') return null
  if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) return null
  if (!isMemberId(paidBy)) return null
  if (typeof date !== 'string' || !isValidDate(date)) return null
  if (typeof category !== 'string' || !isCategory(category)) return null

  const split = parseSplit(value.split, amount)
  if (!split) return null

  return { id, description, amount, paidBy, date, category, split }
}

/** Returns null if any part of the data is wrong */
export function parseExpenses(value: unknown): Expense[] | null {
  if (!Array.isArray(value)) return null

  const expenses: Expense[] = []
  for (const item of value) {
    const expense = parseExpense(item)
    if (!expense) return null
    expenses.push(expense)
  }
  return expenses
}

export function getSampleExpenses(): Expense[] {
  return parseExpenses(sampleData.expenses) ?? []
}

/** Saved expenses, or the sample data if nothing usable is saved */
export function loadExpenses(): Expense[] {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    if (text === null) return getSampleExpenses()

    const data: unknown = JSON.parse(text)
    return parseExpenses(data) ?? getSampleExpenses()
  } catch {
    // Broken JSON, or the browser blocks storage
    return getSampleExpenses()
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch {
    // Storage is full or blocked: the app still works until the page is closed
  }
}
