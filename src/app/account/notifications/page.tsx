import type { Metadata } from "next";
import { NotificationsView } from "@/components/dashboard/notifications-view";
import { requireUser } from "@/lib/auth";
import { getConfig } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await requireUser("/account/notifications");
  const config = await getConfig();
  return <NotificationsView contactEmail={config.contact.email} />;
}
