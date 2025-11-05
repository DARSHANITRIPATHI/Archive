"use client"

import { useEffect, useRef } from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { setRows, setColumns } from "@/store/slices/tableSlice"
import { setTheme } from "@/store/slices/themeSlice"

const STORAGE_KEY = "data-table-manager-state"

interface PersistedState {
  table: {
    rows: any[]
    columns: any[]
  }
  theme: {
    mode: "light" | "dark"
  }
}

export function usePersist() {
  const dispatch = useAppDispatch()
  const tableState = useAppSelector((state) => state.table)
  const themeState = useAppSelector((state) => state.theme)
  const isInitialized = useRef(false)

  // Load from localStorage on mount
  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const state = JSON.parse(stored) as PersistedState
        if (state.table?.rows?.length > 0) {
          dispatch(setRows(state.table.rows))
        }
        if (state.table?.columns) {
          dispatch(setColumns(state.table.columns))
        }
        if (state.theme?.mode) {
          dispatch(setTheme(state.theme.mode))
        }
      }
    } catch (error) {
      console.error("Failed to load persisted state:", error)
    }
  }, [])

  // Save to localStorage whenever state changes
  useEffect(() => {
    try {
      const state: PersistedState = {
        table: {
          rows: tableState.rows,
          columns: tableState.columns,
        },
        theme: {
          mode: themeState.mode,
        },
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error("Failed to persist state:", error)
    }
  }, [tableState.rows, tableState.columns, themeState.mode])
}
