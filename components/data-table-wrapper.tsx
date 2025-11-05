"use client"

import { useEffect, useState } from "react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { setRows } from "@/store/slices/tableSlice"
import { DataTable } from "./data-table"
import { ColumnManagerModal } from "./column-manager-modal"
import { CsvImportExport } from "./csv-import-export"
import { ThemeToggle } from "./theme-toggle"
import { usePersist } from "@/hooks/use-persist"
import { Box, Typography, Button } from "@mui/material"
import { Settings } from "lucide-react"

// Sample data for initial load
const SAMPLE_DATA = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", age: 28, role: "Developer" },
  { id: "2", name: "Bob Smith", email: "bob@example.com", age: 34, role: "Designer" },
  { id: "3", name: "Carol White", email: "carol@example.com", age: 29, role: "Manager" },
  { id: "4", name: "David Brown", email: "david@example.com", age: 45, role: "Developer" },
  { id: "5", name: "Eve Davis", email: "eve@example.com", age: 31, role: "QA Engineer" },
  { id: "6", name: "Frank Miller", email: "frank@example.com", age: 38, role: "DevOps" },
  { id: "7", name: "Grace Lee", email: "grace@example.com", age: 26, role: "Developer" },
  { id: "8", name: "Henry Wilson", email: "henry@example.com", age: 52, role: "Director" },
  { id: "9", name: "Iris Taylor", email: "iris@example.com", age: 30, role: "Designer" },
  { id: "10", name: "Jack Anderson", email: "jack@example.com", age: 27, role: "Developer" },
  { id: "11", name: "Karen Martinez", email: "karen@example.com", age: 35, role: "Manager" },
  { id: "12", name: "Leo Garcia", email: "leo@example.com", age: 41, role: "Developer" },
]

export function DataTableWrapper() {
  usePersist()

  const dispatch = useAppDispatch()
  const rows = useAppSelector((state) => state.table.rows)
  const [columnModalOpen, setColumnModalOpen] = useState(false)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    // Only load sample data if no rows exist
    if (rows.length === 0 && !initialized) {
      dispatch(setRows(SAMPLE_DATA))
      setInitialized(true)
    }
  }, [initialized, rows.length, dispatch])

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Data Table Manager
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <ThemeToggle />
          <Button variant="contained" startIcon={<Settings size={20} />} onClick={() => setColumnModalOpen(true)}>
            Manage Columns
          </Button>
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <CsvImportExport />
      </Box>

      <DataTable />
      <ColumnManagerModal open={columnModalOpen} onClose={() => setColumnModalOpen(false)} />
    </Box>
  )
}
