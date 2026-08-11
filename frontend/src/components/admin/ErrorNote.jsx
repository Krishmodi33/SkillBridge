// Deliberately plain markup, no MUI: this can be rendered straight from a
// Server Component (admin/**/page.js) when a Django fetch throws, without
// crossing into a "use client" boundary just to show an error string.
export default function ErrorNote({ title, error }) {
  return (
    <div style={{ padding: 24, maxWidth: 560, fontFamily: "Arial, sans-serif" }}>
      <p style={{ fontWeight: 600, marginBottom: 8, color: "#212B36" }}>{title}</p>
      <p style={{ color: "#637381", fontSize: 14, lineHeight: 1.6 }}>
        {error instanceof Error ? error.message : String(error)}
      </p>
      <p style={{ color: "#919EAB", fontSize: 13, marginTop: 12 }}>
        Make sure the Django API is running and reachable at the API_URL configured
        in .env.local.
      </p>
    </div>
  );
}
