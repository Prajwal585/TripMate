import { createSlice } from '@reduxjs/toolkit'
import sampleData from '../../data/sample-data.json'
import type { Member } from '../../types'

const initialState: Member[] = sampleData.members

// The five members never change, so there are no actions
const membersSlice = createSlice({
  name: 'members',
  initialState,
  reducers: {},
})

export default membersSlice.reducer
