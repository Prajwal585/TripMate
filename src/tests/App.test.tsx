import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'

describe('routing', () => {
  it('shows the Expenses page at / and marks its link as current', () => {
    renderApp('/')

    expect(screen.getByRole('heading', { name: 'Expenses' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Expenses' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('navigates to the Add expense page', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(screen.getByRole('link', { name: 'Add expense' }))

    expect(screen.getByRole('heading', { name: 'Add expense' })).toBeInTheDocument()
  })

  it('shows Page not found for an unknown URL', () => {
    renderApp('/something-else')

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to Expenses' })).toHaveAttribute('href', '/')
  })
})
