// Deliberately plain markup, no client components: this can be rendered
// straight from a Server Component (admin/**/page.js) when a Django fetch
// throws, without crossing into a "use client" boundary just to show an
// error string.
export default function ErrorNote({ title, error }) {
  return (
    <div className="max-w-xl p-6">
      <p className="mb-2 font-semibold text-foreground">{title}</p>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {error instanceof Error ? error.message : String(error)}
      </p>
      <p className="mt-3 text-xs text-muted-foreground/70">
        Make sure the Django API is running and reachable at the API_URL configured in .env.local.
      </p>
    </div>
  );
}
