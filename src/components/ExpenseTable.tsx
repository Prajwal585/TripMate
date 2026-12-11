import type { Expense, Member } from '../types'
import { formatDate } from '../utils/date'
import { describeSplit } from '../utils/expenses'
import { formatINR } from '../utils/money'

interface ExpenseTableProps {
  expenses: Expense[]
  members: Member[]
  onDelete: (expense: Expense) => void
}

function ExpenseTable({ expenses, members, onDelete }: ExpenseTableProps) {
  const memberOrder = members.map((member) => member.id)
  const getName = (id: string) => members.find((member) => member.id === id)?.name ?? 'Unknown'

  return (
    // Scrolls sideways on small screens. tabIndex lets keyboard users scroll it.
    <div className="table-wrapper" role="region" aria-label="Expenses table" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Description</th>
            <th scope="col">Category</th>
            <th scope="col">Paid by</th>
            <th scope="col" className="amount">
              Amount
            </th>
            <th scope="col">Split</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td className="nowrap">{formatDate(expense.date)}</td>
              <td>{expense.description}</td>
              <td>{expense.category}</td>
              <td>{getName(expense.paidBy)}</td>
              <td className="amount">{formatINR(expense.amount)}</td>
              <td>{describeSplit(expense.split, memberOrder)}</td>
              <td>
                <button
                  type="button"
                  className="button danger"
                  aria-label={`Delete ${expense.description}`}
                  onClick={() => onDelete(expense)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ExpenseTable
