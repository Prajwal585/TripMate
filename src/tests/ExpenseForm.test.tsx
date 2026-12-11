import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'

describe('add expense form', () => {
  it('shows an error next to every invalid field and saves nothing', async () => {
    const user = userEvent.setup()
    const store = renderApp('/expenses/new')

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByText('Description is required')).toBeInTheDocument()
    expect(screen.getByText('Amount is required')).toBeInTheDocument()
    expect(screen.getByText('Select who paid')).toBeInTheDocument()
    expect(screen.getByText('Date is required')).toBeInTheDocument()
    expect(screen.getByText('Category is required')).toBeInTheDocument()
    expect(screen.getByLabelText('Description')).toHaveFocus()
    expect(store.getState().expenses).toHaveLength(6)
  })

  it('saves a valid expense and returns to the Expenses page', async () => {
    const user = userEvent.setup()
    const store = renderApp('/expenses/new')

    await user.type(screen.getByLabelText('Description'), 'Ice cream')
    await user.type(screen.getByLabelText('Amount (₹)'), '250.50')
    await user.selectOptions(screen.getByLabelText('Paid by'), 'Diya')
    await user.type(screen.getByLabelText('Date'), '2026-03-15')
    await user.selectOptions(screen.getByLabelText('Category'), 'Food')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('status')).toHaveTextContent('Expense "Ice cream" was added.')
    expect(screen.getByRole('cell', { name: 'Ice cream' })).toBeInTheDocument()
    expect(store.getState().expenses.at(-1)).toMatchObject({ amount: 25050, paidBy: 'm2' })
  })
})
