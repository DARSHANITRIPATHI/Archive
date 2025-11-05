"use client"

import type { ReactNode } from "react"
import { Provider } from "react-redux"
import { store } from "@/store"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { useAppSelector } from "@/store/hooks"
import { getTheme } from "@/lib/theme"

function ThemeProviderWrapper({ children }: { children: ReactNode }) {
  const mode = useAppSelector((state) => state.theme.mode)
  const theme = getTheme(mode)

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <ThemeProviderWrapper>{children}</ThemeProviderWrapper>
    </Provider>
  )
}
