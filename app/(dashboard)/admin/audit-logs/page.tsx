"use client";
import AdminAuditLogs from "@/components/logistics/admin/AdminAuditLogs";

// Server-backed: the trail is loaded from the platform; no store hydration.
export default function Page() {
  return <AdminAuditLogs />;
}
