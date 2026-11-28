"use client";
// Admin read-only records: the audit trail and invoices.
//
//   GET /logistics/audit-logs/?q=&action=   every state change (admin only)
//   GET /logistics/invoices/                invoices; PDF via the same-origin
//                                           proxy /api/logistics/invoices/{ref}/pdf
//
// Both are written by the platform, never the browser, so there are no
// mutations here. Reads throw on failure (no seed data). Filters go to the
// server; a paginated answer is reported as partial rather than presented as
// the whole trail.

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchStrict, LogisticsApiError } from "../api/client";
import type { AuditLog, Invoice } from "../api/contracts";
import { useAdminSession } from "./queries";

export type { AuditLog, Invoice };

export const recordKeys = {
  audit: (f: AuditFilters) => ["admin", "audit-logs", f] as const,
  invoices: ["admin", "invoices"] as const,
};

const retry = (count: number, err: unknown) =>
  !(
    err instanceof LogisticsApiError &&
    err.status >= 400 &&
    err.status < 500
  ) && count < 1;

type Envelope<T> = { results?: T[]; count?: number; next?: string | null };

/** Rows plus whether the server held more than it returned. */
export type Page<T> = { rows: T[]; total: number | null; partial: boolean };

export function toPage<T>(body: T[] | Envelope<T> | null): Page<T> {
  if (Array.isArray(body))
    return { rows: body, total: body.length, partial: false };
  const rows = body?.results ?? [];
  const total = typeof body?.count === "number" ? body.count : null;
  return {
    rows,
    total,
    partial: !!body?.next || (total !== null && total > rows.length),
  };
}

export type AuditFilters = { q?: string; action?: string };

/** UNVERIFIED: the guide lists the endpoint without its filter names. */
export function auditQuery(f: AuditFilters): string {
  const p = new URLSearchParams();
  if (f.q?.trim()) p.set("q", f.q.trim());
  if (f.action) p.set("action", f.action);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function useAuditLogs(filters: AuditFilters = {}) {
  const { isAdmin } = useAdminSession();
  const key = {
    q: filters.q?.trim() || undefined,
    action: filters.action || undefined,
  };
  return useQuery({
    queryKey: recordKeys.audit(key),
    enabled: isAdmin,
    retry,
    staleTime: 15_000,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      toPage(
        await fetchStrict<AuditLog[] | Envelope<AuditLog>>(
          `/logistics/audit-logs/${auditQuery(key)}`,
          "Could not load the audit trail",
          { signal }
        )
      ),
  });
}

export function useAdminInvoices() {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: recordKeys.invoices,
    enabled: isAdmin,
    retry,
    staleTime: 30_000,
    queryFn: async ({ signal }) =>
      toPage(
        await fetchStrict<Invoice[] | Envelope<Invoice>>(
          "/logistics/invoices/",
          "Could not load invoices",
          { signal }
        )
      ),
  });
}

/**
 * The server's own reading of an invoice: `effective_status` (which knows about
 * overdue) when sent, otherwise `status`. Never worked out from dates here.
 */
export const invoiceStatus = (
  i: Pick<Invoice, "status" | "effective_status">
) => i.effective_status ?? i.status;

export const invoicePdfHref = (ref: string) =>
  `/api/logistics/invoices/${encodeURIComponent(ref)}/pdf`;
