import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Expense, NewExpense } from '../../types'

const initialState: Expense[] = []

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    addExpense: {
      reducer(state, action: PayloadAction<Expense>) {
        // Redux Toolkit lets us "push" because it makes an immutable copy for us
        state.push(action.payload)
      },
      // Creates the id before the action reaches the reducer
      prepare(expense: NewExpense) {
        return { payload: { ...expense, id: nanoid() } }
      },
    },
    deleteExpense(state, action: PayloadAction<string>) {
      return state.filter((expense) => expense.id !== action.payload)
    },
  },
})

export const { addExpense, deleteExpense } = expensesSlice.actions
export default expensesSlice.reducer
