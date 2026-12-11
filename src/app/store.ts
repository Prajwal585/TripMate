import { configureStore } from '@reduxjs/toolkit'
import expensesReducer from '../features/expenses/expensesSlice'
import membersReducer from '../features/members/membersSlice'
import { loadExpenses, saveExpenses } from '../utils/storage'

/** localStorage is read once here and written whenever the expenses change */
export function makeStore() {
  const store = configureStore({
    reducer: {
      members: membersReducer,
      expenses: expensesReducer,
    },
    preloadedState: { expenses: loadExpenses() },
  })

  let savedExpenses = store.getState().expenses
  store.subscribe(() => {
    const { expenses } = store.getState()
    if (expenses !== savedExpenses) {
      savedExpenses = expenses
      saveExpenses(expenses)
    }
  })

  return store
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
