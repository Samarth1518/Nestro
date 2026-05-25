"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { InquiryStatus } from "@/models/Inquiry";

export function InquiryStatusActions({
  id,
  status,
}: {
  id: string;
  status: InquiryStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function setStatus(next: InquiryStatus) {
    setLoading(next);
    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLoading(null);
    if (!res.ok) {
      alert("Could not update status.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex gap-1.5">
      {status !== "replied" && (
        <Button
          variant="outline"
          size="sm"
          disabled={loading !== null}
          onClick={() => setStatus("replied")}
        >
          {loading === "replied" ? "…" : "Mark replied"}
        </Button>
      )}
      {status !== "closed" && (
        <Button
          variant="ghost"
          size="sm"
          disabled={loading !== null}
          onClick={() => setStatus("closed")}
        >
          {loading === "closed" ? "…" : "Close"}
        </Button>
      )}
      {status === "closed" && (
        <Button
          variant="ghost"
          size="sm"
          disabled={loading !== null}
          onClick={() => setStatus("new")}
        >
          {loading === "new" ? "…" : "Reopen"}
        </Button>
      )}
    </div>
  );
}
