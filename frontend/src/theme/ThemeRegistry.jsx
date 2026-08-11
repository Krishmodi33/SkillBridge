"use client";

import { useMemo } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import createAppTheme from "./theme";
import { ColorModeProvider, useColorMode } from "./ColorModeContext";

function ThemedApp({ children }) {
  const { mode } = useColorMode();
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

// Scoped to the admin route group so the public/user-facing pages keep
// using plain Tailwind without pulling MUI's CSS into their bundle.
export default function ThemeRegistry({ children }) {
  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ColorModeProvider>
        <ThemedApp>{children}</ThemedApp>
      </ColorModeProvider>
    </AppRouterCacheProvider>
  );
}
