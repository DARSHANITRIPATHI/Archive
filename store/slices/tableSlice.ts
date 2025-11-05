import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

interface TableRow {
  id: string
  [key: string]: any
}

interface Column {
  key: string
  label: string
  visible: boolean
}

interface TableState {
  rows: TableRow[]
  columns: Column[]
  sortBy: string | null
  sortOrder: "asc" | "desc"
  searchQuery: string
  currentPage: number
  editingRowId: string | null
  editingData: { [key: string]: any } | null
}

const initialState: TableState = {
  rows: [],
  columns: [
    { key: "name", label: "Name", visible: true },
    { key: "email", label: "Email", visible: true },
    { key: "age", label: "Age", visible: true },
    { key: "role", label: "Role", visible: true },
  ],
  sortBy: null,
  sortOrder: "asc",
  searchQuery: "",
  currentPage: 1,
  editingRowId: null,
  editingData: null,
}

const tableSlice = createSlice({
  name: "table",
  initialState,
  reducers: {
    setRows: (state, action: PayloadAction<TableRow[]>) => {
      state.rows = action.payload
    },
    addRow: (state, action: PayloadAction<TableRow>) => {
      state.rows.push(action.payload)
    },
    deleteRow: (state, action: PayloadAction<string>) => {
      state.rows = state.rows.filter((row) => row.id !== action.payload)
    },
    updateRow: (state, action: PayloadAction<TableRow>) => {
      const index = state.rows.findIndex((row) => row.id === action.payload.id)
      if (index !== -1) {
        state.rows[index] = action.payload
      }
    },
    setSortBy: (state, action: PayloadAction<{ column: string; order: "asc" | "desc" }>) => {
      state.sortBy = action.column
      state.sortOrder = action.order
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload
      state.currentPage = 1
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload
    },
    toggleColumnVisibility: (state, action: PayloadAction<string>) => {
      const column = state.columns.find((col) => col.key === action.payload)
      if (column) {
        column.visible = !column.visible
      }
    },
    addColumn: (state, action: PayloadAction<Column>) => {
      state.columns.push(action.payload)
    },
    setColumns: (state, action: PayloadAction<Column[]>) => {
      state.columns = action.payload
    },
    startEditingRow: (state, action: PayloadAction<{ rowId: string; data: { [key: string]: any } }>) => {
      state.editingRowId = action.payload.rowId
      state.editingData = { ...action.payload.data }
    },
    updateEditingData: (state, action: PayloadAction<{ key: string; value: any }>) => {
      if (state.editingData) {
        state.editingData[action.payload.key] = action.payload.value
      }
    },
    cancelEditing: (state) => {
      state.editingRowId = null
      state.editingData = null
    },
    saveEditingRow: (state) => {
      if (state.editingRowId && state.editingData) {
        const index = state.rows.findIndex((row) => row.id === state.editingRowId)
        if (index !== -1) {
          state.rows[index] = { ...state.rows[index], ...state.editingData }
        }
      }
      state.editingRowId = null
      state.editingData = null
    },
  },
})

export const {
  setRows,
  addRow,
  deleteRow,
  updateRow,
  setSortBy,
  setSearchQuery,
  setCurrentPage,
  toggleColumnVisibility,
  addColumn,
  setColumns,
  startEditingRow,
  updateEditingData,
  cancelEditing,
  saveEditingRow,
} = tableSlice.actions

export default tableSlice.reducer
