import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  return (
    <AuthShell
      eyebrow="Account help"
      title={<>Choose a new <em className="text-forest-600">password.</em></>}
      intro="Pick a password you haven't used before. We'll sign you out everywhere else."
      footer={<p>Remembered it? <Link href="/login" className="font-semibold text-forest underline underline-offset-4">Back to sign in</Link></p>}
    >
      <ResetForm token={token} />
    </AuthShell>
  );
}
