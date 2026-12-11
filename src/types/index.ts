// "as const" keeps the exact strings, so the types below are built from these lists
export const CATEGORIES = ['Food', 'Travel', 'Stay', 'Activities', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Member {
  id: string
  name: string
}

// A discriminated union: "type" tells TypeScript which other fields exist
export type Split =
  | { type: 'equal'; memberIds: string[] }
  | { type: 'exact'; shares: Record<string, number> } // paise per member
  | { type: 'percent'; shares: Record<string, number> } // percent per member

export type SplitType = Split['type']

export interface Expense {
  id: string
  description: string
  amount: number // integer paise
  paidBy: string // member id
  date: string // YYYY-MM-DD
  category: Category
  split: Split
}

export type NewExpense = Omit<Expense, 'id'>
