"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Box, Button, Alert, Stack, CircularProgress } from "@mui/material"
import { Download, Upload } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { setRows } from "@/store/slices/tableSlice"

export function CsvImportExport() {
  const dispatch = useAppDispatch()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { rows, columns } = useAppSelector((state) => state.table)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleExportCsv = () => {
    try {
      const visibleColumns = columns.filter((col) => col.visible)

      // Create CSV header
      const headers = visibleColumns.map((col) => col.key).join(",")

      // Create CSV rows
      const csvRows = rows.map((row) =>
        visibleColumns
          .map((col) => {
            const value = row[col.key]
            // Escape quotes and wrap in quotes if contains comma
            const escapedValue = typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value
            return escapedValue
          })
          .join(","),
      )

      const csv = [headers, ...csvRows].join("\n")

      // Create blob and download
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `data-export-${new Date().toISOString().split("T")[0]}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      setSuccess("Data exported successfully")
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError("Failed to export data")
      setTimeout(() => setError(null), 3000)
    }
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const text = await file.text()
      const lines = text.trim().split("\n")

      if (lines.length < 2) {
        throw new Error("CSV file must have at least a header row and one data row")
      }

      // Parse header
      const headerLine = lines[0]
      const headers = headerLine.split(",").map((h) => h.trim())

      // Parse rows
      const importedRows = lines.slice(1).map((line, index) => {
        const values = parseCSVLine(line)
        const row: any = { id: `import-${Date.now()}-${index}` }

        headers.forEach((header, i) => {
          row[header] = values[i]?.trim() || ""
        })

        return row
      })

      // Basic validation
      if (importedRows.length === 0) {
        throw new Error("No valid data rows found in CSV")
      }

      dispatch(setRows(importedRows))
      setSuccess(`Successfully imported ${importedRows.length} rows`)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to import CSV file"
      setError(errorMessage)
      setTimeout(() => setError(null), 3000)
    } finally {
      setLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  // Helper function to parse CSV line handling quoted fields
  const parseCSVLine = (line: string): string[] => {
    const result = []
    let current = ""
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      const nextChar = line[i + 1]

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === "," && !inQuotes) {
        result.push(current)
        current = ""
      } else {
        current += char
      }
    }

    result.push(current)
    return result
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Stack direction="row" spacing={2}>
        <Button variant="outlined" startIcon={<Upload size={20} />} onClick={handleImportClick} disabled={loading}>
          {loading ? <CircularProgress size={20} /> : "Import CSV"}
        </Button>

        <Button
          variant="outlined"
          startIcon={<Download size={20} />}
          onClick={handleExportCsv}
          disabled={rows.length === 0}
        >
          Export CSV
        </Button>

        <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileChange} style={{ display: "none" }} />
      </Stack>
    </Box>
  )
}
