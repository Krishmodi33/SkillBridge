"use client";

import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { hasFileField } from "@/lib/adminResources";

const NONE_VALUE = "__none__";

// Wide fields take the full row; short ones (text/number/select/boolean)
// pair up two-per-row on sm+ so multi-field resources like Lesson (9
// fields) don't turn into one long single-column scroll.
function isWideField(field) {
  return field.type === "textarea" || field.type === "file";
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

function FieldWrap({ field, children }) {
  return (
    <div className={cn("flex flex-col gap-1.5", isWideField(field) && "sm:col-span-2")}>
      {children}
    </div>
  );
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
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <DialogHeader className="border-b p-4 pr-11">
        <DialogTitle>{mode === "edit" ? `Edit ${resource.singular}` : `New ${resource.singular}`}</DialogTitle>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {resource.fields.map((field) => {
            const value = values[field.name] ?? "";
            const inputId = `${resource.key}-${field.name}`;

            if (field.type === "boolean") {
              const unknown = mode === "edit" && !sendableBooleans.has(field.name);
              return (
                <FieldWrap key={field.name} field={field}>
                  <div className="flex items-center gap-2.5">
                    <Switch
                      id={inputId}
                      checked={Boolean(value)}
                      onCheckedChange={(checked) => setBooleanField(field.name, checked)}
                    />
                    <Label htmlFor={inputId}>{field.label}</Label>
                  </div>
                  {unknown && (
                    <p className="pl-0.5 text-xs text-muted-foreground">
                      Current value isn&apos;t returned by the API -- toggle to set it explicitly.
                    </p>
                  )}
                </FieldWrap>
              );
            }

            if (field.type === "file") {
              const existing = mode === "edit" ? row?.[field.name] : null;
              return (
                <FieldWrap key={field.name} field={field}>
                  <Label>{field.label}</Label>
                  <label
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit cursor-pointer")}
                  >
                    {values[field.name]?.name || "Choose file"}
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setField(field.name, e.target.files?.[0] ?? null)}
                    />
                  </label>
                  {existing && !values[field.name] && (
                    <p className="text-xs text-muted-foreground">
                      Current: {String(existing).split("/").pop()}
                    </p>
                  )}
                </FieldWrap>
              );
            }

            if (field.type === "select") {
              const options = field.fk
                ? fkOptions[field.fk] || []
                : (field.choices || []).map((c) => ({ value: c, label: toTitleCase(c) }));
              const selectValue = value === "" ? NONE_VALUE : String(value);
              // Base UI's <Select> only shows a friendly label in the
              // trigger when it's given this value->label map -- without
              // it, <SelectValue> falls back to rendering the raw value.
              const selectItems = [
                { value: NONE_VALUE, label: field.required ? "Select…" : "None" },
                ...options.map((opt) => ({ value: String(opt.value), label: opt.label })),
              ];

              return (
                <FieldWrap key={field.name} field={field}>
                  <Label htmlFor={inputId}>
                    {field.label}
                    {field.required && <span className="text-destructive">*</span>}
                  </Label>
                  <Select
                    items={selectItems}
                    value={selectValue}
                    onValueChange={(v) => {
                      if (v === NONE_VALUE) return setField(field.name, "");
                      setField(field.name, field.fk ? Number(v) : v);
                    }}
                  >
                    <SelectTrigger id={inputId} className="w-full">
                      <SelectValue placeholder={field.required ? "Select…" : "None"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE_VALUE}>
                        <span className="text-muted-foreground">{field.required ? "Select…" : "None"}</span>
                      </SelectItem>
                      {options.map((opt) => (
                        <SelectItem key={opt.value} value={String(opt.value)}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {field.helperText && <p className="text-xs text-muted-foreground">{field.helperText}</p>}
                </FieldWrap>
              );
            }

            const typeMap = { number: "number", url: "url", email: "email" };
            return (
              <FieldWrap key={field.name} field={field}>
                <Label htmlFor={inputId}>
                  {field.label}
                  {field.required && <span className="text-destructive">*</span>}
                </Label>
                {field.type === "textarea" ? (
                  <Textarea
                    id={inputId}
                    value={value}
                    required={field.required}
                    onChange={(e) => setField(field.name, e.target.value)}
                    className="min-h-24"
                  />
                ) : (
                  <Input
                    id={inputId}
                    type={typeMap[field.type] || "text"}
                    value={value}
                    required={field.required}
                    step={field.type === "number" ? "any" : undefined}
                    onChange={(e) => setField(field.name, e.target.value)}
                  />
                )}
                {field.helperText && <p className="text-xs text-muted-foreground">{field.helperText}</p>}
              </FieldWrap>
            );
          })}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : mode === "edit" ? "Save changes" : "Create"}
        </Button>
      </DialogFooter>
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

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 p-0 sm:max-w-xl">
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
      </DialogContent>
    </Dialog>
  );
}
