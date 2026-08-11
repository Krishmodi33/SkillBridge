"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import AdminSidebar from "./AdminSidebar";

export default function AdminShell({ user, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AdminSidebar user={user} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* No top navbar -- this is the only way to reach the drawer below
          the md breakpoint, so it floats above the content instead. */}
      <IconButton
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        sx={{
          display: { xs: "inline-flex", md: "none" },
          position: "fixed",
          top: 12,
          left: 12,
          zIndex: (t) => t.zIndex.drawer + 1,
          bgcolor: "background.paper",
          boxShadow: "0 0 2px 0 rgba(145,158,171,0.2), 0 8px 16px -4px rgba(145,158,171,0.24)",
          "&:hover": { bgcolor: "background.paper" },
        }}
      >
        <MenuRoundedIcon />
      </IconButton>

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          px: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 7, md: 4 },
          pb: 4,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
