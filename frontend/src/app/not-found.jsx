import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="public-scheme flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4 text-center text-foreground">
      <p className="tabular text-sm text-muted-foreground">404</p>
      <h1 className="display text-2xl font-semibold">Page not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Button className="mt-3" nativeButton={false} render={<Link href="/" />}>
        Back to home
      </Button>
    </div>
  );
}
