import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import { CATEGORIES } from '../types'
import type { Member, NewExpense } from '../types'
import { validateExpense } from '../utils/validation'
import type { FormErrors, FormValues } from '../utils/validation'
import FieldError from './FieldError'
import SplitFields from './SplitFields'

interface ExpenseFormProps {
  members: Member[]
  today: string
  onSave: (expense: NewExpense) => void
  onCancel: () => void
}

type TextField = 'description' | 'amount' | 'paidBy' | 'date' | 'category'

function ExpenseForm({ members, today, onSave, onCancel }: ExpenseFormProps) {
  const memberIds = members.map((member) => member.id)
  const formRef = useRef<HTMLFormElement>(null)

  // Form data is temporary and only used here, so it stays out of Redux
  const [values, setValues] = useState<FormValues>({
    description: '',
    amount: '',
    paidBy: '',
    date: '',
    category: '',
    splitType: 'equal',
    selectedIds: memberIds,
    exactShares: {},
    percentShares: {},
  })
  const [errors, setErrors] = useState<FormErrors>({})

  // After a failed save, move the cursor to the first field with an error
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errors])

  function update(changes: Partial<FormValues>) {
    setValues((current) => ({ ...current, ...changes }))
  }

  /** The props that every simple input shares */
  function fieldProps(name: TextField) {
    return {
      id: name,
      value: values[name],
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        update({ [name]: event.target.value }),
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = validateExpense(values, memberIds, today)

    if (result.ok) onSave(result.expense)
    else setErrors(result.errors)
  }

  return (
    // noValidate: we show our own messages instead of the browser's pop-ups
    <form ref={formRef} className="form card" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="description">Description</label>
        <input type="text" {...fieldProps('description')} />
        <FieldError id="description-error" message={errors.description} />
      </div>

      <div className="field">
        <label htmlFor="amount">Amount (₹)</label>
        <input type="text" inputMode="decimal" {...fieldProps('amount')} />
        <FieldError id="amount-error" message={errors.amount} />
      </div>

      <div className="field">
        <label htmlFor="paidBy">Paid by</label>
        <select {...fieldProps('paidBy')}>
          <option value="">Select a member</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <FieldError id="paidBy-error" message={errors.paidBy} />
      </div>

      <div className="field">
        <label htmlFor="date">Date</label>
        <input type="date" max={today} {...fieldProps('date')} />
        <FieldError id="date-error" message={errors.date} />
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select {...fieldProps('category')}>
          <option value="">Select a category</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <FieldError id="category-error" message={errors.category} />
      </div>

      <SplitFields members={members} values={values} errors={errors} onChange={update} />

      <div className="actions">
        <button type="submit" className="button primary">
          Save
        </button>
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default ExpenseForm
