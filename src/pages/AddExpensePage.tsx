import { useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import ExpenseForm from '../components/ExpenseForm'
import { addExpense } from '../features/expenses/expensesSlice'
import type { NewExpense } from '../types'
import { getToday } from '../utils/date'

function AddExpensePage() {
  const members = useAppSelector((state) => state.members)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  function handleSave(expense: NewExpense) {
    dispatch(addExpense(expense))
    navigate('/', { state: { message: `Expense "${expense.description}" was added.` } })
  }

  return (
    <>
      <h1>Add expense</h1>
      <ExpenseForm
        members={members}
        today={getToday()}
        onSave={handleSave}
        onCancel={() => navigate('/')}
      />
    </>
  )
}

export default AddExpensePage
