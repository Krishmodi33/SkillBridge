"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { hasFileField } from "@/lib/adminResources";

// Wide fields take the full row; short ones (text/number/select/boolean)
// pair up two-per-row on sm+ so multi-field resources like Lesson (9
// fields) don't turn into one long single-column scroll.
function fieldSpan(field) {
  return field.type === "textarea" || field.type === "file" ? 12 : 6;
}

function toTitleCase(value) {
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w[0]?.toUpperCase() + w.slice(1))
    .join(" ");
}

function initialFormValues(resource, row) {
  const values = {};
  for (const field of resource.fields) {
    if (field.type === "boolean") {
      values[field.name] = row ? Boolean(row[field.name]) : Boolean(field.default);
    } else if (field.type === "file") {
      values[field.name] = null; // a File object once the admin picks a new one
    } else {
      const raw = row ? row[field.name] : undefined;
      values[field.name] = raw ?? field.default ?? "";
    }
  }
  return values;
}

/** Some list/detail serializers don't echo back every write-only field (e.g.
 * Instructor.is_active never comes back from the API at all -- see
 * backend/instructors/serializers.py). For those we have no real starting
 * value, so a boolean field only gets sent when either we know the row's
 * actual value or the admin explicitly flipped the switch -- never a
 * blind default that could silently stomp the field on every unrelated edit. */
function knownBooleanFields(resource, mode, row) {
  const known = new Set();
  for (const field of resource.fields) {
    if (field.type !== "boolean") continue;
    if (mode === "create" || (row && row[field.name] !== undefined)) known.add(field.name);
  }
  return known;
}

/** Builds either a FormData (when the resource has a file field) or a plain
 * object (JSON) payload, skipping empty optional values so PATCH requests
 * only touch what the admin actually changed. */
function buildPayload(resource, values, sendableBooleans) {
  const multipart = hasFileField(resource);
  const body = multipart ? new FormData() : {};

  const set = (name, value) => {
    if (multipart) body.append(name, value);
    else body[name] = value;
  };

  for (const field of resource.fields) {
    const value = values[field.name];

    if (field.type === "boolean") {
      if (!sendableBooleans.has(field.name)) continue;
      set(field.name, multipart ? (value ? "true" : "false") : Boolean(value));
      continue;
    }
    if (field.type === "file") {
      if (value instanceof File) set(field.name, value);
      continue;
    }
    if (value === "" || value === null || value === undefined) continue;
    set(field.name, field.type === "number" ? (multipart ? String(value) : Number(value)) : value);
  }

  return { body, multipart };
}

/**
 * Holds the actual form state. Mounted fresh (via a `key` on the parent)
 * every time the dialog opens for a different row/mode, so initial state
 * comes from plain useState initializers instead of an effect that copies
 * props into state on every open.
 */
function ResourceForm({ mode, resource, row, fkOptions, onClose, onSubmit }) {
  const [values, setValues] = useState(() => initialFormValues(resource, mode === "edit" ? row : null));
  const [sendableBooleans, setSendableBooleans] = useState(() =>
    knownBooleanFields(resource, mode, mode === "edit" ? row : null)
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  function setBooleanField(name, value) {
    setField(name, value);
    setSendableBooleans((prev) => new Set(prev).add(name));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { body, multipart } = buildPayload(resource, values, sendableBooleans);
      await onSubmit(body, multipart);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {mode === "edit" ? `Edit ${resource.singular}` : `New ${resource.singular}`}
        <IconButton size="small" onClick={onClose} disabled={submitting}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2.5} sx={{ pt: 0.5 }}>
          {error && (
            <Grid size={{ xs: 12 }}>
              <Alert severity="error">{error}</Alert>
            </Grid>
          )}

          {resource.fields.map((field) => {
            const value = values[field.name] ?? "";

            if (field.type === "boolean") {
              const unknown = mode === "edit" && !sendableBooleans.has(field.name);
              return (
                <Grid key={field.name} size={{ xs: 12, sm: fieldSpan(field) }}>
                  <Stack spacing={0.25}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={Boolean(value)}
                          onChange={(e) => setBooleanField(field.name, e.target.checked)}
                        />
                      }
                      label={field.label}
                    />
                    {unknown && (
                      <Typography variant="caption" color="text.secondary" sx={{ pl: 1.5 }}>
                        Current value isn&apos;t returned by the API -- toggle to set it explicitly.
                      </Typography>
                    )}
                  </Stack>
                </Grid>
              );
            }

            if (field.type === "file") {
              const existing = mode === "edit" ? row?.[field.name] : null;
              return (
                <Grid key={field.name} size={{ xs: 12, sm: fieldSpan(field) }}>
                  <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                      {field.label}
                    </Typography>
                    <Button variant="outlined" component="label" size="small" sx={{ alignSelf: "flex-start" }}>
                      {values[field.name]?.name || "Choose file"}
                      <input
                        type="file"
                        hidden
                        onChange={(e) => setField(field.name, e.target.files?.[0] ?? null)}
                      />
                    </Button>
                    {existing && !values[field.name] && (
                      <Typography variant="caption" color="text.secondary">
                        Current: {String(existing).split("/").pop()}
                      </Typography>
                    )}
                  </Stack>
                </Grid>
              );
            }

            if (field.type === "select") {
              const options = field.fk
                ? fkOptions[field.fk] || []
                : (field.choices || []).map((c) => ({ value: c, label: toTitleCase(c) }));
              return (
                <Grid key={field.name} size={{ xs: 12, sm: fieldSpan(field) }}>
                  <TextField
                    select
                    label={field.label}
                    value={value}
                    required={field.required}
                    helperText={field.helperText}
                    onChange={(e) => setField(field.name, e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="">
                      <em>{field.required ? "Select…" : "None"}</em>
                    </MenuItem>
                    {options.map((opt) => (
                      <MenuItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              );
            }

            const typeMap = { number: "number", url: "url", email: "email" };
            return (
              <Grid key={field.name} size={{ xs: 12, sm: fieldSpan(field) }}>
                <TextField
                  label={field.label}
                  type={typeMap[field.type] || "text"}
                  value={value}
                  required={field.required}
                  helperText={field.helperText}
                  onChange={(e) => setField(field.name, e.target.value)}
                  multiline={field.type === "textarea"}
                  minRows={field.type === "textarea" ? 3 : undefined}
                  fullWidth
                  slotProps={field.type === "number" ? { htmlInput: { step: "any" } } : undefined}
                />
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? "Saving…" : mode === "edit" ? "Save changes" : "Create"}
        </Button>
      </DialogActions>
    </form>
  );
}

export default function ResourceFormDialog({
  open,
  mode,
  resource,
  row,
  fkOptions = {},
  onClose,
  onSubmit,
}) {
  // Keyed by resource/mode/row so a fresh ResourceForm mounts (and
  // re-initializes its state from scratch) every time the dialog is opened,
  // rather than syncing props into state via an effect.
  const formKey = `${resource.key}-${mode}-${row ? resource.rowKey(row) : "new"}`;
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={fullScreen}>
      {open && (
        <ResourceForm
          key={formKey}
          mode={mode}
          resource={resource}
          row={row}
          fkOptions={fkOptions}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
