import { NextResponse } from "next/server";
import { auth } from "@/auth";
import type { Session } from "next-auth";

export type AuthError = NextResponse;

export async function requireUser(): Promise<
  { ok: true; session: Session } | { ok: false; response: AuthError }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { ok: true, session };
}

export async function requireOwner(): Promise<
  { ok: true; session: Session } | { ok: false; response: AuthError }
> {
  const userResult = await requireUser();
  if (!userResult.ok) return userResult;
  if (userResult.session.user.role !== "owner") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Only property owners can perform this action" },
        { status: 403 }
      ),
    };
  }
  return userResult;
}
