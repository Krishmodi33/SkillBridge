export default function EmptyState({ title, action }) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border p-10 text-center">
      <p className="text-sm text-muted-foreground">{title}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
