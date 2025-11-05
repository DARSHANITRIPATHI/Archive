"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Checkbox,
  FormControlLabel,
  TextField,
  Stack,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material"
import { Trash2, GripVertical } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { setColumns } from "@/store/slices/tableSlice"

interface ColumnManagerModalProps {
  open: boolean
  onClose: () => void
}

export function ColumnManagerModal({ open, onClose }: ColumnManagerModalProps) {
  const dispatch = useAppDispatch()
  const columns = useAppSelector((state) => state.table.columns)
  const [newColumnKey, setNewColumnKey] = useState("")
  const [newColumnLabel, setNewColumnLabel] = useState("")
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [localColumns, setLocalColumns] = useState(columns)

  const handleToggleVisibility = (columnKey: string) => {
    const updated = localColumns.map((col) => (col.key === columnKey ? { ...col, visible: !col.visible } : col))
    setLocalColumns(updated)
  }

  const handleAddColumn = () => {
    if (newColumnKey && newColumnLabel) {
      const newColumn = { key: newColumnKey, label: newColumnLabel, visible: true }
      setLocalColumns([...localColumns, newColumn])
      setNewColumnKey("")
      setNewColumnLabel("")
    }
  }

  const handleRemoveColumn = (index: number) => {
    setLocalColumns(localColumns.filter((_, i) => i !== index))
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex !== null && draggedIndex !== index) {
      const newColumns = [...localColumns]
      ;[newColumns[draggedIndex], newColumns[index]] = [newColumns[index], newColumns[draggedIndex]]
      setLocalColumns(newColumns)
      setDraggedIndex(index)
    }
  }

  const handleSave = () => {
    dispatch(setColumns(localColumns))
    onClose()
  }

  const handleCancel = () => {
    setLocalColumns(columns)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          {/* Existing Columns */}
          <Box>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Visible Columns
            </Typography>
            <Paper variant="outlined" sx={{ p: 0, maxHeight: 300, overflow: "auto" }}>
              <List>
                {localColumns.map((column, index) => (
                  <ListItem
                    key={column.key}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={() => setDraggedIndex(null)}
                    sx={{
                      backgroundColor: draggedIndex === index ? "#f0f0f0" : "transparent",
                      cursor: "move",
                      "&:hover": { backgroundColor: "#f9f9f9" },
                    }}
                    secondaryAction={
                      localColumns.length > 1 && (
                        <Tooltip title="Delete column">
                          <IconButton
                            edge="end"
                            onClick={() => handleRemoveColumn(index)}
                            size="small"
                            sx={{ color: "error.main" }}
                          >
                            <Trash2 size={18} />
                          </IconButton>
                        </Tooltip>
                      )
                    }
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <GripVertical size={18} />
                    </ListItemIcon>
                    <ListItemText primary={column.label} secondary={`Key: ${column.key}`} />
                    <FormControlLabel
                      sx={{ ml: 2 }}
                      control={
                        <Checkbox checked={column.visible} onChange={() => handleToggleVisibility(column.key)} />
                      }
                      label="Show"
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Box>

          {/* Add New Column */}
          <Box sx={{ pt: 1, borderTop: "1px solid #eee" }}>
            <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
              Add New Column
            </Typography>
            <Stack spacing={1}>
              <TextField
                label="Field Key"
                value={newColumnKey}
                onChange={(e) => setNewColumnKey(e.target.value)}
                placeholder="e.g., department"
                size="small"
              />
              <TextField
                label="Column Label"
                value={newColumnLabel}
                onChange={(e) => setNewColumnLabel(e.target.value)}
                placeholder="e.g., Department"
                size="small"
              />
              <Button
                variant="outlined"
                onClick={handleAddColumn}
                fullWidth
                disabled={!newColumnKey || !newColumnLabel}
              >
                Add Column
              </Button>
            </Stack>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleCancel}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  )
}
