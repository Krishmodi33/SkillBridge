"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { navSections } from "./nav-config";
import { useColorMode } from "@/theme/ColorModeContext";

export const SIDEBAR_WIDTH = 280;

function isActive(pathname, href) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function initials(name) {
  if (!name) return "A";
  return name.slice(0, 2).toUpperCase();
}

function AccountFooter({ user }) {
  const router = useRouter();
  const { mode, toggleColorMode } = useColorMode();
  const [loggingOut, setLoggingOut] = useState(false);
  const isDark = mode === "dark";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <Box sx={{ px: 2, py: 2, flexShrink: 0 }}>
      <Divider sx={{ mb: 2, borderStyle: "dashed" }} />

      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2, px: 0.5 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main", fontSize: 14 }}>
          {initials(user?.username)}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.username || "Admin"}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {user?.email || ""}
          </Typography>
        </Box>
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          px: 1.5,
          py: 0.75,
          mb: 1.5,
          borderRadius: 1.5,
          bgcolor: "action.hover",
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {isDark ? (
            <DarkModeRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
          ) : (
            <LightModeRoundedIcon fontSize="small" sx={{ color: "text.secondary" }} />
          )}
          <Typography variant="body2" fontWeight={600}>
            {isDark ? "Dark mode" : "Light mode"}
          </Typography>
        </Stack>
        <Switch
          size="small"
          checked={isDark}
          onChange={toggleColorMode}
          inputProps={{ "aria-label": "Toggle dark mode" }}
        />
      </Stack>

      <Button
        fullWidth
        variant="outlined"
        color="error"
        size="small"
        startIcon={<LogoutRoundedIcon fontSize="small" />}
        onClick={handleLogout}
        disabled={loggingOut}
      >
        {loggingOut ? "Logging out…" : "Logout"}
      </Button>
    </Box>
  );
}

function SidebarContent({ pathname, onNavigate, user }) {
  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", px: 3, py: 3, flexShrink: 0 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "10px",
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "primary.contrastText",
            fontWeight: 800,
            fontSize: 18,
          }}
        >
          S
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ lineHeight: 1.2 }}>
            SkillBridge
          </Typography>
          <Chip
            label="Admin"
            size="small"
            sx={{
              height: 18,
              fontSize: 11,
              mt: 0.4,
              bgcolor: "rgba(0, 167, 111, 0.16)",
              color: "primary.dark",
              fontWeight: 700,
            }}
          />
        </Box>
      </Stack>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, pb: 2, minHeight: 0 }}>
        {navSections.map((section) => (
          <List
            key={section.subheader}
            subheader={
              <ListSubheader
                disableSticky
                sx={{
                  bgcolor: "transparent",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                  color: "text.disabled",
                  lineHeight: "32px",
                }}
              >
                {section.subheader}
              </ListSubheader>
            }
          >
            {section.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <ListItemButton
                  key={item.href}
                  component={Link}
                  href={item.href}
                  onClick={onNavigate}
                  selected={active}
                  sx={{
                    mb: 0.5,
                    color: active ? "primary.main" : "text.secondary",
                    "&.Mui-selected": {
                      bgcolor: "rgba(0, 167, 111, 0.08)",
                      "&:hover": { bgcolor: "rgba(0, 167, 111, 0.16)" },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.title}
                    slotProps={{
                      primary: { fontSize: 14, fontWeight: active ? 700 : 600 },
                    }}
                  />
                </ListItemButton>
              );
            })}
          </List>
        ))}
      </Box>

      <AccountFooter user={user} />
    </Box>
  );
}

export default function AdminSidebar({ user, mobileOpen, onClose }) {
  const pathname = usePathname();

  return (
    <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH },
        }}
      >
        <SidebarContent pathname={pathname} onNavigate={onClose} user={user} />
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            borderRight: "1px dashed",
            borderColor: "divider",
          },
        }}
        open
      >
        <SidebarContent pathname={pathname} user={user} />
      </Drawer>
    </Box>
  );
}
