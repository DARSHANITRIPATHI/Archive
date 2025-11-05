import { configureStore } from "@reduxjs/toolkit"
import { combineReducers } from "@reduxjs/toolkit"
import tableReducer from "./slices/tableSlice"
import themeReducer from "./slices/themeSlice"

const rootReducer = combineReducers({
  table: tableReducer,
  theme: themeReducer,
})

export const store = configureStore({
  reducer: rootReducer,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
