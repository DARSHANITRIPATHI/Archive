"use client"

import type React from "react"

import { useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TextField,
  Box,
  Tooltip,
  IconButton,
} from "@mui/material"
import { ArrowUpDown, ArrowUp, ArrowDown, Trash2, Edit2, Check, X } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  setSortBy,
  setSearchQuery,
  setCurrentPage,
  startEditingRow,
  cancelEditing,
  saveEditingRow,
  updateEditingData,
  deleteRow,
} from "@/store/slices/tableSlice"

export function DataTable() {
  const dispatch = useAppDispatch()
  const { rows, columns, sortBy, sortOrder, searchQuery, currentPage, editingRowId, editingData } = useAppSelector(
    (state) => state.table,
  )

  // Filter rows based on search query
  const filteredRows = useMemo(() => {
    return rows.filter((row) =>
      Object.values(row).some((value) => String(value).toLowerCase().includes(searchQuery.toLowerCase())),
    )
  }, [rows, searchQuery])

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortBy) return filteredRows

    const sorted = [...filteredRows].sort((a, b) => {
      const aValue = a[sortBy]
      const bValue = b[sortBy]

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortOrder === "asc" ? aValue - bValue : bValue - aValue
      }

      const aString = String(aValue).toLowerCase()
      const bString = String(bValue).toLowerCase()

      if (sortOrder === "asc") {
        return aString.localeCompare(bString)
      } else {
        return bString.localeCompare(aString)
      }
    })

    return sorted
  }, [filteredRows, sortBy, sortOrder])

  // Pagination
  const pageSize = 10
  const paginatedRows = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize
    return sortedRows.slice(startIdx, startIdx + pageSize)
  }, [sortedRows, currentPage])

  const handleSort = (columnKey: string) => {
    if (sortBy === columnKey) {
      dispatch(setSortBy({ column: columnKey, order: sortOrder === "asc" ? "desc" : "asc" }))
    } else {
      dispatch(setSortBy({ column: columnKey, order: "asc" }))
    }
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchQuery(e.target.value))
  }

  const handlePageChange = (_: unknown, newPage: number) => {
    dispatch(setCurrentPage(newPage + 1))
  }

  const handleDeleteRow = (rowId: string) => {
    if (confirm("Are you sure you want to delete this row?")) {
      dispatch(deleteRow(rowId))
    }
  }

  const handleEditRow = (row: any) => {
    dispatch(startEditingRow({ rowId: row.id, data: row }))
  }

  const handleSaveEditing = () => {
    if (editingData) {
      // Validate age if it exists
      if (editingData.age !== undefined && editingData.age !== "") {
        const ageNum = Number(editingData.age)
        if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
          alert("Age must be a valid number between 0 and 150")
          return
        }
      }
    }
    dispatch(saveEditingRow())
  }

  const handleCancelEditing = () => {
    dispatch(cancelEditing())
  }

  const handleEditingChange = (key: string, value: any) => {
    dispatch(updateEditingData({ key, value }))
  }

  const visibleColumns = columns.filter((col) => col.visible)

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ mb: 2, display: "flex", gap: 1 }}>
        <TextField
          placeholder="Search all fields..."
          value={searchQuery}
          onChange={handleSearch}
          size="small"
          fullWidth
          sx={{ maxWidth: 400 }}
        />
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 1 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              {visibleColumns.map((column) => (
                <TableCell
                  key={column.key}
                  onClick={() => handleSort(column.key)}
                  sx={{
                    cursor: "pointer",
                    fontWeight: 600,
                    userSelect: "none",
                    "&:hover": { backgroundColor: "#eeeeee" },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {column.label}
                    {sortBy === column.key ? (
                      sortOrder === "asc" ? (
                        <ArrowUp size={16} />
                      ) : (
                        <ArrowDown size={16} />
                      )
                    ) : (
                      <ArrowUpDown size={16} opacity={0.5} />
                    )}
                  </Box>
                </TableCell>
              ))}
              <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={visibleColumns.length + 1} align="center" sx={{ py: 4 }}>
                  No data available
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => (
                <TableRow
                  key={row.id}
                  sx={{
                    backgroundColor: editingRowId === row.id ? "#f9f9f9" : "transparent",
                    "&:hover": { backgroundColor: "#fafafa" },
                  }}
                >
                  {visibleColumns.map((column) => (
                    <TableCell key={`${row.id}-${column.key}`}>
                      {editingRowId === row.id ? (
                        <TextField
                          value={editingData?.[column.key] ?? ""}
                          onChange={(e) => handleEditingChange(column.key, e.target.value)}
                          size="small"
                          fullWidth
                          type={column.key === "age" ? "number" : "text"}
                          inputProps={{
                            step: column.key === "age" ? "1" : undefined,
                          }}
                        />
                      ) : (
                        row[column.key]
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      {editingRowId === row.id ? (
                        <>
                          <Tooltip title="Save">
                            <IconButton size="small" onClick={handleSaveEditing} sx={{ color: "green" }}>
                              <Check size={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel">
                            <IconButton size="small" onClick={handleCancelEditing} sx={{ color: "orange" }}>
                              <X size={18} />
                            </IconButton>
                          </Tooltip>
                        </>
                      ) : (
                        <>
                          <Tooltip title="Edit">
                            <IconButton size="small" onClick={() => handleEditRow(row)} sx={{ color: "primary.main" }}>
                              <Edit2 size={18} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteRow(row.id)}
                              sx={{ color: "error.main" }}
                            >
                              <Trash2 size={18} />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10]}
        component="div"
        count={sortedRows.length}
        rowsPerPage={pageSize}
        page={currentPage - 1}
        onPageChange={handlePageChange}
        sx={{ mt: 2 }}
      />
    </Box>
  )
}
