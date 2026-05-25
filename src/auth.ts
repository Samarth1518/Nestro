import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";

import { authConfig } from "@/auth.config";
import clientPromise from "@/lib/mongodb";
import { connectMongoose } from "@/lib/mongoose";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validators/auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: MongoDBAdapter(clientPromise, { databaseName: "nestro" }),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        await connectMongoose();
        const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).lean();
        if (!user || !user.passwordHash) return null;

        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  events: {
    // When a user signs up via Google OAuth for the first time, the adapter
    // creates the document but we need to give them a default role.
    async createUser({ user }) {
      if (!user.id) return;
      await connectMongoose();
      const existing = await User.findById(user.id).lean();
      if (existing && !existing.role) {
        await User.findByIdAndUpdate(user.id, { role: "renter" });
      }
    },
  },
});
