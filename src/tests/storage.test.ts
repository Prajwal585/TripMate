import { describe, expect, it } from 'vitest'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../utils/storage'

describe('storage', () => {
  it('uses the sample data when nothing is saved', () => {
    expect(loadExpenses()).toHaveLength(6)
  })

  it('uses the sample data when the saved data cannot be read', () => {
    for (const bad of ['not json', '{}', '[{"id":"x"}]']) {
      localStorage.setItem(STORAGE_KEY, bad)
      expect(loadExpenses()).toHaveLength(6)
    }
  })

  it('keeps an empty list after everything was deleted', () => {
    saveExpenses([])
    expect(loadExpenses()).toEqual([])
  })
})
