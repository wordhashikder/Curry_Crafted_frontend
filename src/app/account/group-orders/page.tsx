import type { Metadata } from "next";
import { GroupOrdersView } from "@/components/dashboard/group-orders-view";
import { getGroupOrders } from "@/lib/account-server";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Group orders" };

export default async function GroupOrdersPage() {
  await requireUser("/account/group-orders");
  const { open, saved } = await getGroupOrders();
  return <GroupOrdersView open={open} saved={saved} />;
}
