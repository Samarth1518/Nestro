import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectMongoose } from "@/lib/mongoose";
import { User } from "@/models/User";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Your account" };

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  await connectMongoose();
  const user = await User.findById(session.user.id).lean();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Your account</h1>
      <Card>
        <CardHeader>
          <CardTitle>{user?.name || "Unnamed user"}</CardTitle>
          <CardDescription>{user?.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div>
            <span className="text-muted-foreground">Role: </span>
            <span className="font-medium capitalize">{user?.role}</span>
          </div>
          {user?.city && (
            <div>
              <span className="text-muted-foreground">City: </span>
              <span className="font-medium">{user.city}</span>
            </div>
          )}
          {user?.phone && (
            <div>
              <span className="text-muted-foreground">Phone: </span>
              <span className="font-medium">
                {user.phone}{" "}
                {user.phoneVerified && (
                  <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">
                    Verified
                  </span>
                )}
              </span>
            </div>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Editing your profile arrives in Milestone 2.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
