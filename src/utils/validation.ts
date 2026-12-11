import type { NewExpense, Split, SplitType } from '../types'
import { isValidDate } from './date'
import { isCategory } from './expenses'
import { formatHundredths, formatINR, parseHundredths } from './money'

const MAX_AMOUNT = 100_000_000 // ₹10,00,000 in paise
const MAX_DESCRIPTION = 60
const HUNDRED_PERCENT = 10_000 // 100% in hundredths

/** What the form inputs hold. Inputs always give us text. */
export interface FormValues {
  description: string
  amount: string
  paidBy: string
  date: string
  category: string
  splitType: SplitType
  selectedIds: string[]
  exactShares: Record<string, string>
  percentShares: Record<string, string>
}

export interface FormErrors {
  description?: string
  amount?: string
  paidBy?: string
  date?: string
  category?: string
  split?: string // error for the split as a whole
  shares?: Record<string, string> // error for one member's input
}

export type ValidationResult =
  | { ok: true; expense: NewExpense }
  | { ok: false; errors: FormErrors }

function validateAmount(text: string): { paise: number } | { error: string } {
  const value = text.trim()
  if (value === '') return { error: 'Amount is required' }
  if (value.startsWith('-')) return { error: 'Amount must be more than ₹0' }

  const paise = parseHundredths(value)
  if (paise === null) return { error: 'Enter a number with up to 2 decimals' }
  if (paise === 0) return { error: 'Amount must be more than ₹0' }
  if (paise > MAX_AMOUNT) return { error: 'Amount must be at most ₹10,00,000' }
  return { paise }
}

/** Reads one input per member. A blank input counts as 0. */
function readShares(
  inputs: Record<string, string>,
  memberIds: string[],
  maximum: number,
  message: string,
) {
  const values: Record<string, number> = {}
  const errors: Record<string, string> = {}

  for (const id of memberIds) {
    const text = (inputs[id] ?? '').trim()
    const value = text === '' ? 0 : parseHundredths(text)

    if (value === null || value > maximum) errors[id] = message
    else if (value > 0) values[id] = value
  }

  const total = Object.values(values).reduce((sum, value) => sum + value, 0)
  const isValid = Object.keys(errors).length === 0
  return { values, errors, total, isValid }
}

function validateSplit(
  values: FormValues,
  memberIds: string[],
  amount: number | null,
): { split?: Split; error?: string; shareErrors?: Record<string, string> } {
  if (values.splitType === 'equal') {
    const selected = memberIds.filter((id) => values.selectedIds.includes(id))
    if (selected.length === 0) return { error: 'Select at least one member' }
    return { split: { type: 'equal', memberIds: selected } }
  }

  if (values.splitType === 'exact') {
    const result = readShares(
      values.exactShares,
      memberIds,
      Number.MAX_SAFE_INTEGER,
      'Enter ₹0 or more, with up to 2 decimals',
    )
    if (!result.isValid) return { shareErrors: result.errors }
    // Without a valid amount there is nothing to compare the total with
    if (amount === null) return {}

    const difference = amount - result.total
    if (difference > 0) return { error: `${formatINR(difference)} left to assign` }
    if (difference < 0) return { error: `${formatINR(-difference)} over the amount` }
    return { split: { type: 'exact', shares: result.values } }
  }

  const result = readShares(
    values.percentShares,
    memberIds,
    HUNDRED_PERCENT,
    'Enter 0 to 100, with up to 2 decimals',
  )
  if (!result.isValid) return { shareErrors: result.errors }

  const difference = HUNDRED_PERCENT - result.total
  if (difference > 0) return { error: `${formatHundredths(difference)}% left to assign` }
  if (difference < 0) return { error: `${formatHundredths(-difference)}% over 100%` }

  const shares: Record<string, number> = {}
  for (const [id, value] of Object.entries(result.values)) shares[id] = value / 100
  return { split: { type: 'percent', shares } }
}

/** Checks every field and returns either a ready-to-save expense or all the errors */
export function validateExpense(
  values: FormValues,
  memberIds: string[],
  today: string,
): ValidationResult {
  const errors: FormErrors = {}
  const description = values.description.trim()

  if (description === '') errors.description = 'Description is required'
  else if (description.length > MAX_DESCRIPTION) {
    errors.description = `Description must be ${MAX_DESCRIPTION} characters or fewer`
  }

  const amountResult = validateAmount(values.amount)
  const amount = 'paise' in amountResult ? amountResult.paise : null
  if ('error' in amountResult) errors.amount = amountResult.error

  if (!memberIds.includes(values.paidBy)) errors.paidBy = 'Select who paid'

  if (values.date === '') errors.date = 'Date is required'
  else if (!isValidDate(values.date)) errors.date = 'Enter a valid date'
  else if (values.date > today) errors.date = 'Date cannot be in the future'

  const category = isCategory(values.category) ? values.category : null
  if (category === null) errors.category = 'Category is required'

  const { split, error, shareErrors } = validateSplit(values, memberIds, amount)
  if (error) errors.split = error
  if (shareErrors) errors.shares = shareErrors

  if (Object.keys(errors).length > 0 || amount === null || category === null || !split) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    expense: {
      description,
      amount,
      paidBy: values.paidBy,
      date: values.date,
      category,
      split,
    },
  }
}
