import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderApp } from './renderApp'

describe('expenses page', () => {
  it('filters by category and shows the filtered total', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.selectOptions(screen.getByLabelText('Filter by category'), 'Food')

    expect(screen.getByText('₹4,250.00')).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: 'Villa booking' })).not.toBeInTheDocument()
  })

  it('deletes only after the user confirms', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const store = renderApp()
    const button = screen.getByRole('button', { name: 'Delete Villa booking' })

    await user.click(button)
    expect(store.getState().expenses).toHaveLength(6)

    confirm.mockReturnValue(true)
    await user.click(button)
    expect(store.getState().expenses).toHaveLength(5)
    // Rohan owed ₹7,300 including ₹4,800 for the villa
    expect(screen.getByText('owes ₹2,500.00')).toBeInTheDocument()
  })
})
