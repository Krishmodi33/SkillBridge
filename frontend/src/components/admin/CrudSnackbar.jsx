"use client";

import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";

export default function CrudSnackbar({ snackbar, onClose }) {
  return (
    <Snackbar
      open={Boolean(snackbar)}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      {snackbar ? (
        <Alert severity={snackbar.severity} onClose={onClose} variant="filled" sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
