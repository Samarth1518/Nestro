import type { NextAuthConfig } from "next-auth";

// Edge-safe config — no Mongoose/MongoClient imports here.
// Used by middleware. The full config (with adapter + Credentials provider)
// lives in src/auth.ts.
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;
      const protectedPrefixes = ["/account", "/owner", "/wishlist"];
      const isProtected = protectedPrefixes.some((p) => pathname.startsWith(p));
      if (isProtected && !isLoggedIn) return false;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as { id?: string }).id ?? token.sub;
        const role = (user as { role?: string }).role;
        if (role === "renter" || role === "owner" || role === "admin") {
          token.role = role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? token.sub!;
        const role = token.role as string | undefined;
        if (role === "renter" || role === "owner" || role === "admin") {
          session.user.role = role;
        }
      }
      return session;
    },
  },
  session: { strategy: "jwt" },
  providers: [], // Filled in src/auth.ts (Credentials + Google)
} satisfies NextAuthConfig;
