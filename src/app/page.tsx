import { auth } from "@/auth";
import MarketingHome from "@/components/home/marketing-home";
import { OwnerDashboard } from "@/components/dashboard/owner-dashboard";
import { RenterDashboard } from "@/components/dashboard/renter-dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const user = session?.user;

  if (user?.id && user.role === "owner") {
    return <OwnerDashboard ownerId={user.id} ownerName={user.name || ""} />;
  }
  if (user?.id && user.role === "renter") {
    return <RenterDashboard userId={user.id} userName={user.name || ""} />;
  }
  return <MarketingHome />;
}
