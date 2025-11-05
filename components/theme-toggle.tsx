"use client"

import { IconButton, Tooltip } from "@mui/material"
import { Moon, Sun } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { toggleTheme } from "@/store/slices/themeSlice"

export function ThemeToggle() {
  const dispatch = useAppDispatch()
  const mode = useAppSelector((state) => state.theme.mode)

  const handleToggle = () => {
    dispatch(toggleTheme())
  }

  return (
    <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
      <IconButton onClick={handleToggle} color="inherit">
        {mode === "light" ? <Moon size={20} /> : <Sun size={20} />}
      </IconButton>
    </Tooltip>
  )
}
