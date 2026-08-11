import { createTheme } from "@mui/material/styles";
import { palette, grey } from "./palette";

// Dark-mode surface colors, chosen to sit near the existing grey scale
// (grey[900]/grey[800]) rather than pure black, matching the Minimal-style
// look the light palette already follows.
const darkBackground = { default: "#141A21", paper: "#1C252E" };

export default function createAppTheme(mode = "light") {
  const isLight = mode === "light";

  return createTheme({
    cssVariables: false,
    palette: {
      mode,
      ...palette,
      background: isLight
        ? { default: grey[200], paper: "#FFFFFF" }
        : darkBackground,
      text: isLight
        ? { primary: grey[800], secondary: grey[600], disabled: grey[500] }
        : { primary: "#FFFFFF", secondary: grey[500], disabled: grey[600] },
      divider: isLight ? "rgba(145, 158, 171, 0.2)" : "rgba(145, 158, 171, 0.24)",
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily: "var(--font-public-sans), Arial, sans-serif",
      h4: { fontWeight: 700 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: "none" },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: isLight ? grey[200] : darkBackground.default },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: isLight
              ? "0 0 2px 0 rgba(145,158,171,0.2), 0 12px 24px -4px rgba(145,158,171,0.12)"
              : "0 0 2px 0 rgba(0,0,0,0.2), 0 12px 24px -4px rgba(0,0,0,0.4)",
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8 },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: "none",
            backgroundColor: isLight ? "#FFFFFF" : darkBackground.paper,
            color: isLight ? grey[800] : "#FFFFFF",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: "none",
            backgroundImage: "none",
            backgroundColor: isLight ? "#FFFFFF" : darkBackground.paper,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600 },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px dashed ${isLight ? grey[300] : "rgba(145, 158, 171, 0.24)"}`,
          },
          head: {
            color: isLight ? grey[600] : grey[400],
            fontWeight: 600,
            backgroundColor: isLight ? grey[100] : "#28323D",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: { borderRadius: 8 },
        },
      },
    },
  });
}
