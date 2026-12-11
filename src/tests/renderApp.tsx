import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { makeStore } from '../app/store'

/** Renders the whole app at a given URL and returns the Redux store */
export function renderApp(path = '/') {
  const store = makeStore()
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return store
}
