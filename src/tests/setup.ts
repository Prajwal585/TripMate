import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Reset everything after each test so tests don't affect each other
afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})
