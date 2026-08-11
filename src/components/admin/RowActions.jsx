"use client";

import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";

/** Edit/Delete icon pair shared by every admin resource table. `loading`
 * shows a spinner in place of the edit icon while that row's full detail
 * record is being fetched (see useResourceCrud's openEdit). */
export default function RowActions({ onEdit, onDelete, loading }) {
  return (
    <>
      <IconButton size="small" onClick={onEdit} disabled={loading}>
        {loading ? <CircularProgress size={16} /> : <EditRoundedIcon fontSize="small" />}
      </IconButton>
      <IconButton size="small" color="error" onClick={onDelete} disabled={loading}>
        <DeleteOutlineRoundedIcon fontSize="small" />
      </IconButton>
    </>
  );
}
