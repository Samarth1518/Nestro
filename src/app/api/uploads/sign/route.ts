import { NextResponse } from "next/server";
import { requireOwner } from "@/lib/auth-helpers";
import { signUpload } from "@/lib/cloudinary";

export async function POST() {
  const ownerCheck = await requireOwner();
  if (!ownerCheck.ok) return ownerCheck.response;

  const params = signUpload("nestro/listings");
  return NextResponse.json(params);
}
