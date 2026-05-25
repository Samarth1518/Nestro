"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  listingId: string;
  initiallySaved?: boolean;
  authed: boolean;
  variant?: "icon" | "default";
  className?: string;
  onChange?: (saved: boolean) => void;
}

export function SaveButton({
  listingId,
  initiallySaved = false,
  authed,
  variant = "default",
  className,
  onChange,
}: Props) {
  const router = useRouter();
  const [saved, setSaved] = useState(initiallySaved);
  const [loading, setLoading] = useState(false);

  async function toggle(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    if (!authed) {
      router.push(`/login?callbackUrl=/listings/${listingId}`);
      return;
    }
    setLoading(true);
    const prev = saved;
    setSaved(!prev); // optimistic
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });
    if (!res.ok) {
      setSaved(prev);
      setLoading(false);
      return;
    }
    const json = (await res.json()) as { saved: boolean };
    setSaved(json.saved);
    onChange?.(json.saved);
    setLoading(false);
    router.refresh();
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full bg-background/95 shadow-sm transition-colors hover:bg-background",
          className
        )}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart
            className={cn(
              "h-4 w-4",
              saved ? "fill-red-500 text-red-500" : "text-foreground"
            )}
          />
        )}
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? "default" : "outline"}
      onClick={toggle}
      disabled={loading}
      className={className}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Heart
          className={cn("mr-2 h-4 w-4", saved && "fill-current")}
        />
      )}
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
