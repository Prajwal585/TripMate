import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import BalanceList from '../components/BalanceList'
import ExpenseTable from '../components/ExpenseTable'
import { deleteExpense } from '../features/expenses/expensesSlice'
import { CATEGORIES } from '../types'
import type { Expense } from '../types'
import { calculateBalances } from '../utils/balances'
import { filterByCategory, getTotal, isCategory, sortByNewest } from '../utils/expenses'
import type { CategoryFilter } from '../utils/expenses'
import { formatINR } from '../utils/money'

/** The Add expense page sends a message along when it navigates here */
function readMessage(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'message' in state) {
    return typeof state.message === 'string' ? state.message : ''
  }
  return ''
}

function ExpensesPage() {
  const members = useAppSelector((state) => state.members)
  const expenses = useAppSelector((state) => state.expenses)
  const dispatch = useAppDispatch()
  const location = useLocation()
  const navigate = useNavigate()

  // Only this page needs the filter, so it is local state, not Redux
  const [filter, setFilter] = useState<CategoryFilter>('All')
  const [message] = useState(() => readMessage(location.state))

  // Remove the message from history so a page reload doesn't show it again
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location, navigate])

  // Calculated from the expenses on every render, so they can never be out of date
  const balances = calculateBalances(members, expenses)
  const visibleExpenses = sortByNewest(filterByCategory(expenses, filter))

  function handleDelete(expense: Expense) {
    if (window.confirm(`Delete "${expense.description}"?`)) {
      dispatch(deleteExpense(expense.id))
    }
  }

  return (
    <>
      <h1>Expenses</h1>
      {message && (
        <p className="success" role="status">
          {message}
        </p>
      )}

      <BalanceList members={members} balances={balances} />

      <section aria-labelledby="expenses-heading">
        <h2 id="expenses-heading">All expenses</h2>

        {expenses.length === 0 ? (
          <div className="empty card">
            <p>No expenses yet.</p>
            <Link to="/expenses/new">Add your first expense</Link>
          </div>
        ) : (
          <>
            <div className="toolbar">
              <div className="filter">
                <label htmlFor="filter">Filter by category</label>
                <select
                  id="filter"
                  value={filter}
                  onChange={(event) => {
                    const { value } = event.target
                    setFilter(isCategory(value) ? value : 'All')
                  }}
                >
                  <option value="All">All</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <p className="total">
                Total shown: <strong>{formatINR(getTotal(visibleExpenses))}</strong>
              </p>
            </div>

            {visibleExpenses.length === 0 ? (
              <p className="empty card">No expenses in the {filter} category.</p>
            ) : (
              <ExpenseTable
                expenses={visibleExpenses}
                members={members}
                onDelete={handleDelete}
              />
            )}
          </>
        )}
      </section>
    </>
  )
}

export default ExpensesPage
