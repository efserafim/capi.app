import { requirePlatformAdmin } from "@/features/admin/auth";
import { AdminShell } from "@/components/layout/admin-shell";

export default async function PlatformLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await requirePlatformAdmin();

  return <AdminShell userEmail={user.email}>{children}</AdminShell>;
}
