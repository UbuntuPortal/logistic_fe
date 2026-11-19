"use client";
// Admin workspace data layer (admin FE guide ADM-01 … ADM-06).
//
// Same rules as the carrier layer:
//  1. Reads use `fetchStrict`: a failure is an error the screen shows, never
//     seed data. (The old admin screens hydrated through a fallback reader
//     that swapped failures for sample rates, which could then be "approved"
//     and "published" without a request.)
//  2. The server owns every transition. Nothing changes on screen until the
//     server confirms; after each write the affected lists, counts and
//     metrics are refetched.
//  3. Rates keep their API shape here (`base_rate`, `markup_pct`, `sell_rate`,
//     `published`, `is_bookable`): an admin needs the carrier net and Ubuntu's
//     margin side by side, and nothing is recomputed in the browser.

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { fetchMutation, fetchStrict, LogisticsApiError } from "../api/client";
import type {
  AdminMetrics,
  Carrier,
  MarkupPolicy as MarkupPolicyDto,
  Rate as RateDto,
  RateCounts,
  RateCreate,
} from "../api/contracts";

export type {
  AdminMetrics,
  Carrier,
  MarkupPolicyDto,
  RateCounts,
  RateCreate,
  RateDto,
};

export const adminKeys = {
  all: ["admin"] as const,
  metrics: ["admin", "metrics"] as const,
  rates: ["admin", "rates"] as const,
  rateList: (f: RateFilters) => ["admin", "rates", "list", f] as const,
  rate: (id: string) => ["admin", "rates", "detail", id] as const,
  rateCounts: ["admin", "rates", "counts"] as const,
  carriers: ["admin", "carriers"] as const,
  policies: ["admin", "markup-policies"] as const,
};

/** Never retry a 4xx; retry a network or 5xx failure once. */
const retry = (count: number, err: unknown) =>
  !(
    err instanceof LogisticsApiError &&
    err.status >= 400 &&
    err.status < 500
  ) && count < 1;

const unwrap = <T>(body: T[] | { results?: T[] } | null): T[] =>
  Array.isArray(body) ? body : (body?.results ?? []);

const qs = (params: Record<string, string | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
};

/** Load admin data only once the session is known to be the backend `admin`. */
export function useAdminSession() {
  const { data, status } = useSession();
  const role = data?.user?.role ?? null;
  return {
    status,
    role,
    isAdmin: status === "authenticated" && role === "admin",
  };
}

// ---- ADM-01 metrics --------------------------------------------------------

/**
 * `GET /logistics/admin/metrics`. Revenue is Ubuntu's earned markup on paid
 * bookings, as the server computes it — never booking value summed here.
 */
export function useAdminMetrics() {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.metrics,
    enabled: isAdmin,
    retry,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    queryFn: ({ signal }) =>
      fetchStrict<AdminMetrics>(
        "/logistics/admin/metrics",
        "Could not load the dashboard figures",
        { signal }
      ),
  });
}

// ---- ADM-03 rate records and queue counts ---------------------------------

export type RateFilters = {
  /** Server status filter: pending | approved | rejected | expired | draft. */
  status?: string;
  q?: string;
  carrier?: string;
  container_type?: string;
};

export function useAdminRates(filters: RateFilters = {}) {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.rateList(filters),
    enabled: isAdmin,
    retry,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    // Keep the current rows on screen while a new filter loads.
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<RateDto[] | { results?: RateDto[] }>(
          `/logistics/rates/${qs(filters)}`,
          "Could not load rates",
          { signal }
        )
      ),
  });
}

/** `GET /logistics/rates/counts/` — the review-queue tab numbers. */
export function useRateCounts() {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.rateCounts,
    enabled: isAdmin,
    retry,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    queryFn: ({ signal }) =>
      fetchStrict<RateCounts>(
        "/logistics/rates/counts/",
        "Could not load rate counts",
        { signal }
      ),
  });
}

/** `GET /logistics/rates/{id}/` — the fresh record behind a markup decision. */
export function useAdminRate(id: string | null) {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.rate(id ?? ""),
    enabled: isAdmin && !!id,
    retry,
    queryFn: ({ signal }) =>
      fetchStrict<RateDto>(
        `/logistics/rates/${encodeURIComponent(id!)}/`,
        "Could not load the rate",
        { signal }
      ),
  });
}

/** Carrier records, for choosing a carrier by id (never by typed name). */
export function useAdminCarriers() {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.carriers,
    enabled: isAdmin,
    retry,
    staleTime: 5 * 60_000,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<Carrier[] | { results?: Carrier[] }>(
          "/logistics/carriers/",
          "Could not load carriers",
          { signal }
        )
      ),
  });
}

// ---- ADM-04 / ADM-05 / ADM-06 rate transitions ----------------------------

/** After any rate write: lists, counts, the dashboard and the inbox. */
function useRefreshRates() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: adminKeys.rates });
    void qc.invalidateQueries({ queryKey: adminKeys.metrics });
    void qc.invalidateQueries({ queryKey: ["notifications"] });
  };
}

const rateAction = (id: string, action: string) =>
  `/logistics/rates/${encodeURIComponent(id)}/${action}/`;

export function useApproveRate() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<RateDto>(
        rateAction(id, "approve"),
        "Could not approve the rate"
      ),
    onSuccess: refresh,
  });
}

export function useRejectRate() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      fetchMutation<RateDto>(
        rateAction(id, "reject"),
        "Could not reject the rate",
        {
          method: "POST",
          body: reason?.trim() ? { reason: reason.trim() } : {},
        }
      ),
    onSuccess: refresh,
  });
}

/** The platform caps markup at 25%. */
export const MARKUP_CAP_PCT = 25;

/**
 * `POST /logistics/rates/{id}/markup/`. With `pct` it applies that percentage;
 * without, it sends `{}` so the server applies its saved suggestion.
 */
export function useApplyMarkup() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: ({ id, pct }: { id: string; pct?: number }) =>
      fetchMutation<RateDto>(
        rateAction(id, "markup"),
        "Could not apply markup",
        {
          method: "POST",
          body: pct === undefined ? {} : { pct: pct.toFixed(2) },
        }
      ),
    onSuccess: refresh,
  });
}

/** Bulk: accept the policy suggestion on the given (or all eligible) rates. */
export function useApplySuggestedMarkup() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: (ids?: string[]) =>
      fetchMutation<{ updated: number }>(
        "/logistics/rates/apply-suggested-markup/",
        "Could not apply the suggested markup",
        { method: "POST", body: ids?.length ? { ids } : {} }
      ),
    onSuccess: refresh,
  });
}

export function usePublishRate() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<RateDto>(
        rateAction(id, "publish"),
        "Could not publish the rate"
      ),
    onSuccess: refresh,
  });
}

export function useUnpublishRate() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<RateDto>(
        rateAction(id, "unpublish"),
        "Could not unpublish the rate"
      ),
    onSuccess: refresh,
  });
}

/** An admin enters a rate on a carrier's behalf (it joins the review queue). */
export function useCreateRate() {
  const refresh = useRefreshRates();
  return useMutation({
    mutationFn: (body: RateCreate) =>
      fetchMutation<RateDto>("/logistics/rates/", "Could not submit the rate", {
        method: "POST",
        body,
      }),
    onSuccess: refresh,
  });
}

export type HubSyncInput = {
  pol_code: string;
  pod_code: string;
  carrier?: string;
};

export type HubSyncResult = {
  created?: number;
  skipped_published?: number;
  no_carrier?: string[];
  errors?: unknown;
  [k: string]: unknown;
};

/**
 * `POST /logistics/rates/sync-from-hub/` for one lane (and optionally one
 * carrier code). Synced rates enter the pending queue. Never retried: the
 * operator reads the result and decides.
 */
export function useHubSync() {
  const refresh = useRefreshRates();
  return useMutation({
    retry: false,
    mutationFn: (input: HubSyncInput) =>
      fetchMutation<HubSyncResult>(
        "/logistics/rates/sync-from-hub/",
        "Could not sync rates from the Carrier Hub",
        {
          method: "POST",
          body: {
            pol_code: input.pol_code.trim().toUpperCase(),
            pod_code: input.pod_code.trim().toUpperCase(),
            ...(input.carrier?.trim() ? { carrier: input.carrier.trim() } : {}),
          },
        }
      ),
    onSuccess: refresh,
  });
}

// ---- Rate state, read from the server's fields ----------------------------

/** The status to show: `effective_status` overlays expiry on `status`. */
export const rateStatus = (r: RateDto) =>
  String(r.effective_status ?? r.status ?? "").toLowerCase();

/** Live means the server says so: published (and bookable when reported). */
export const isLive = (r: RateDto) =>
  r.published === true && r.is_bookable !== false;

/**
 * Which actions to offer, in the guide's order: approve → markup → publish.
 * These only decide which buttons appear; the server validates every call
 * (approval, applied markup and valid dates) and its refusal is shown.
 */
export function rateActions(r: RateDto) {
  const s = rateStatus(r);
  const stored = String(r.status ?? "").toLowerCase();
  return {
    approve: s === "pending",
    reject: s === "pending" || (stored === "approved" && !r.published),
    markup: stored === "approved" && s !== "expired" && !r.published,
    publish:
      stored === "approved" &&
      r.markup_applied &&
      !r.published &&
      s !== "expired",
    unpublish: r.published === true,
  };
}

/** Plain-language message for a failed request, with 403 called out. */
export function describeAdminError(err: unknown): string {
  if (err instanceof LogisticsApiError) {
    if (err.status === 403)
      return "Access denied. This action needs an admin account.";
    return err.message;
  }
  return err instanceof Error ? err.message : "Something went wrong";
}

// ---- ADM-06 markup policies -----------------------------------------------

export type MarkupPolicyDraft = {
  id?: string;
  carrier: string;
  pol_code: string;
  pod_code: string;
  pct: string;
  priority: string;
  active: boolean;
};

/**
 * Request body for a policy. A new rule omits blank scope fields (blank means
 * "any"). An edit sends `null` for a cleared scope field: PATCH ignores an
 * omitted field, so leaving it out would silently keep the old, narrower
 * scope.
 */
export function policyBody(draft: MarkupPolicyDraft) {
  const scope = (v: string) => v.trim() || null;
  const body: Record<string, unknown> = {
    pct: draft.pct.trim(),
    priority: Number(draft.priority) || 0,
    active: draft.active,
  };
  for (const key of ["carrier", "pol_code", "pod_code"] as const) {
    const v = scope(draft[key]);
    if (v !== null || draft.id) body[key] = v;
  }
  return body;
}

export function useMarkupPolicies() {
  const { isAdmin } = useAdminSession();
  return useQuery({
    queryKey: adminKeys.policies,
    enabled: isAdmin,
    retry,
    staleTime: 60_000,
    queryFn: async ({ signal }) =>
      unwrap(
        await fetchStrict<MarkupPolicyDto[] | { results?: MarkupPolicyDto[] }>(
          "/logistics/markup-policies/",
          "Could not load markup rules",
          { signal }
        )
      ),
  });
}

/** Policies change suggestions, so rates are refreshed too. */
function useRefreshPolicies() {
  const qc = useQueryClient();
  return () => {
    void qc.invalidateQueries({ queryKey: adminKeys.policies });
    void qc.invalidateQueries({ queryKey: adminKeys.rates });
  };
}

export function useSaveMarkupPolicy() {
  const refresh = useRefreshPolicies();
  return useMutation({
    mutationFn: (draft: MarkupPolicyDraft) =>
      draft.id
        ? fetchMutation<MarkupPolicyDto>(
            `/logistics/markup-policies/${encodeURIComponent(draft.id)}/`,
            "Could not update the rule",
            { method: "PATCH", body: policyBody(draft) }
          )
        : fetchMutation<MarkupPolicyDto>(
            "/logistics/markup-policies/",
            "Could not create the rule",
            { method: "POST", body: policyBody(draft) }
          ),
    onSuccess: refresh,
  });
}

export function useDeleteMarkupPolicy() {
  const refresh = useRefreshPolicies();
  return useMutation({
    mutationFn: (id: string) =>
      fetchMutation<void>(
        `/logistics/markup-policies/${encodeURIComponent(id)}/`,
        "Could not delete the rule",
        { method: "DELETE" }
      ),
    onSuccess: refresh,
  });
}
