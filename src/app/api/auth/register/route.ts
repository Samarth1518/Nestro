import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectMongoose } from "@/lib/mongoose";
import { User } from "@/models/User";
import { signupSchema } from "@/lib/validators/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, password, role } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    await connectMongoose();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return NextResponse.json(
        { error: { email: ["An account with this email already exists"] } },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
    });

    return NextResponse.json(
      { ok: true, id: user._id.toString() },
      { status: 201 }
    );
  } catch (err) {
    console.error("[register] failed:", err);
    return NextResponse.json(
      { error: { _form: ["Something went wrong. Please try again."] } },
      { status: 500 }
    );
  }
}
