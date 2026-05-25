import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        We couldn't find that page.
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The listing may have been removed, or the link is broken.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/">
          <Button>Back to home</Button>
        </Link>
        <Link href="/search">
          <Button variant="outline">Browse stays</Button>
        </Link>
      </div>
    </div>
  );
}
