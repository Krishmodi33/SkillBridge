// Deliberately plain markup, no client component: every caller is a Server
// Component that already caught a publicGet() rejection, so this just needs
// to say what happened and how to recover -- no interactivity.
export default function ErrorState({ title = "Something went wrong.", error }) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border p-8 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <p className="mt-3 text-xs text-muted-foreground">
        Make sure the SkillBridge API is running and reachable.
      </p>
    </div>
  );
}
