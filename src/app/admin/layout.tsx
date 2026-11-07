import { AdminShell } from "@/components/layout/admin/AdminShell";

/**
 * AdminLayout — Server Component.
 * Interactive state (sidebar collapse, mobile menu) is delegated to
 * AdminShell, a Client Component island. This layout can be made async
 * in a future phase to perform server-side auth/role checks.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
