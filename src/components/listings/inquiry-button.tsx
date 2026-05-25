"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ChipToggle } from "@/components/ui/chip-toggle";

interface Props {
  listingId: string;
  authed: boolean;
  listingTitle: string;
}

export function InquiryButton({ listingId, authed, listingTitle }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState<"email" | "phone">("email");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function onOpen() {
    if (!authed) {
      router.push(`/login?callbackUrl=/listings/${listingId}`);
      return;
    }
    setOpen(true);
    setSent(false);
    setError(null);
  }

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId, message, preferredContact: contact }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        error?: { message?: string[]; _form?: string[] } | string;
      } | null;
      const text =
        typeof body?.error === "string"
          ? body.error
          : body?.error?.message?.[0] ||
            body?.error?._form?.[0] ||
            "Could not send inquiry.";
      setError(text);
      return;
    }
    setSent(true);
  }

  return (
    <>
      <Button className="w-full" size="lg" onClick={onOpen}>
        Send inquiry
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={sent ? "Inquiry sent" : `Inquire about ${listingTitle}`}
      >
        {sent ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              The owner has been notified. They'll get back to you via your preferred contact.
            </p>
            <Button className="w-full" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="message">Your message</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                placeholder="Hi! I'm interested in this place. Could you share availability and viewing times?"
              />
            </div>

            <div className="space-y-1.5">
              <Label>How should they contact you?</Label>
              <div className="flex gap-2">
                <ChipToggle active={contact === "email"} onClick={() => setContact("email")}>
                  Email
                </ChipToggle>
                <ChipToggle active={contact === "phone"} onClick={() => setContact("phone")}>
                  Phone
                </ChipToggle>
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={onSubmit} disabled={submitting || message.trim().length < 10}>
                {submitting ? "Sending…" : "Send"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
