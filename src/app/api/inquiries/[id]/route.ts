import { NextResponse } from "next/server";
import { Types } from "mongoose";

import { requireOwner } from "@/lib/auth-helpers";
import { connectMongoose } from "@/lib/mongoose";
import { Inquiry } from "@/models/Inquiry";
import { inquiryPatchSchema } from "@/lib/validators/inquiry";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = inquiryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectMongoose();
  const inquiry = await Inquiry.findById(id);
  if (!inquiry) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (inquiry.owner.toString() !== ownerCheck.session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  inquiry.status = parsed.data.status;
  await inquiry.save();
  return NextResponse.json({ ok: true });
}
