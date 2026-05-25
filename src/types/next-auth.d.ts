import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    role?: "renter" | "owner" | "admin";
  }
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role?: "renter" | "owner" | "admin";
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "renter" | "owner" | "admin";
  }
}
