"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createResource, updateResource, deleteResource, getResource } from "@/lib/adminClient";
import { detailPath } from "@/lib/adminResources";

/** Some list serializers omit fields the detail/write serializer has (e.g.
 * CourseListSerializer drops `status`, and nests `category`/`instructor` as
 * full objects on the detail serializer instead of a plain id). Editing
 * straight off a list row risks silently resubmitting a stale default for
 * whatever's missing, so openEdit always re-fetches the full detail record
 * first and flattens any nested FK objects back down to their id. */
function normalizeDetail(resource, detail, fallbackRow) {
  const merged = { ...fallbackRow, ...detail };
  for (const field of resource.fields) {
    if (field.type === "select" && field.fk) {
      const value = merged[field.name];
      if (value && typeof value === "object") merged[field.name] = value.id;
    }
  }
  return merged;
}

/**
 * Shared state machine behind every admin resource table: an add/edit form
 * dialog, a delete confirmation, and a success/error snackbar. Mutations go
 * through lib/adminClient.js (the /api/admin-data proxy); on success the
 * table's data reloads via router.refresh() rather than local state
 * patching, since the server page is the source of truth for pagination.
 */
export function useResourceCrud(resource) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [loadingRowKey, setLoadingRowKey] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [snackbar, setSnackbar] = useState(null);

  const openCreate = () => {
    setEditingRow(null);
    setFormOpen(true);
  };

  async function openEdit(row) {
    const key = resource.rowKey(row);
    setLoadingRowKey(key);
    try {
      const detail = await getResource(detailPath(resource, row));
      setEditingRow(normalizeDetail(resource, detail, row));
      setFormOpen(true);
    } catch (err) {
      setSnackbar({ severity: "error", message: `Couldn't load details: ${err.message}` });
    } finally {
      setLoadingRowKey(null);
    }
  }

  const closeForm = () => setFormOpen(false);

  async function submit(payload, isMultipart) {
    if (editingRow) {
      await updateResource(detailPath(resource, editingRow), payload, isMultipart);
    } else {
      await createResource(resource.apiBase, payload, isMultipart);
    }
    setFormOpen(false);
    setSnackbar({ severity: "success", message: editingRow ? "Changes saved." : "Created." });
    router.refresh();
  }

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleteBusy(true);
    try {
      await deleteResource(detailPath(resource, deletingRow));
      setSnackbar({ severity: "success", message: "Deleted." });
      setDeletingRow(null);
      router.refresh();
    } catch (err) {
      setSnackbar({ severity: "error", message: err.message });
    } finally {
      setDeleteBusy(false);
    }
  }

  return {
    formOpen,
    editingRow,
    loadingRowKey,
    openCreate,
    openEdit,
    closeForm,
    submit,
    deletingRow,
    setDeletingRow,
    deleteBusy,
    confirmDelete,
    snackbar,
    setSnackbar,
  };
}
