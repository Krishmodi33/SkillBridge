"use client";

import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function StatCard({ title, value, icon: Icon, color = "primary" }) {
  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, height: "100%" }}>
      <Stack direction="row" spacing={{ xs: 1.5, sm: 2 }} sx={{ alignItems: "center" }}>
        <Box
          sx={{
            width: { xs: 40, sm: 48 },
            height: { xs: 40, sm: 48 },
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: `${color}.lighter`,
            color: `${color}.dark`,
            flexShrink: 0,
          }}
        >
          <Icon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ typography: { xs: "h5", sm: "h4" } }} noWrap>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {title}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}
