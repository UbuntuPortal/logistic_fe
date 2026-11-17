"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Send, FileSignature, Ban, Route } from "lucide-react";
import { StatusBadge } from "@/components/logistics/common/StatusBadge";
import { useStore, type Booking } from "@/lib/logistics/store";
import { bookingsFromDtos } from "@/lib/logistics/adapters";
import {
  supplyMbl,
  recordCarrierSubmission,
  getSubmissionRoute,
  cancelBooking,
  LogisticsApiError,
  type SubmissionRoute,
} from "@/lib/logistics/services";

// The admin's real levers on a booking. There is no browser-side stage control:
// the platform advances the stage itself as each step lands, so the controls
// here are the concrete writes that cause that advance — record the MBL, hand
// the booking to the carrier, cancel it. Every write returns the updated
// booking, which is merged back into the store.

const ROUTE_LABEL: Record<SubmissionRoute["route"], string> = {
  api: "Carrier API",
  inttra: "INTTRA",
  manual: "Manual / email",
};

const ROUTE_TONE: Record<
  SubmissionRoute["route"],
  "green" | "purple" | "amber"
> = {
  api: "green",
  inttra: "purple",
  manual: "amber",
};

export default function AdminBookingActions({ booking }: { booking: Booking }) {
  const { setBookings } = useStore();
  const [mbl, setMbl] = useState("");
  const [route, setRoute] = useState<SubmissionRoute["route"]>("manual");
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [submissionRoute, setSubmissionRoute] =
    useState<SubmissionRoute | null>(null);
  const [routeKnown, setRouteKnown] = useState(false);

  const live = booking.live;
  const ref = booking.ref;

  // Ask the platform which channel it would use for this booking. A failed
  // (seeded) answer is left unshown rather than guessed.
  useEffect(() => {
    let alive = true;
    if (!live) {
      setRouteKnown(true);
      return;
    }
    getSubmissionRoute(ref, { route: "manual" }).then(({ data, sample }) => {
      if (!alive) return;
      setSubmissionRoute(sample ? null : data);
      setRouteKnown(true);
    });
    return () => {
      alive = false;
    };
  }, [ref, live]);

  const cancelled = booking.status === "CANCELLED";

  const merge = (dto: Parameters<typeof bookingsFromDtos>[0][number]) => {
    // A merged record came back from a live API call, so it keeps its live flag.
    const updated = { ...bookingsFromDtos([dto])[0], live: true };
    setBookings(prev => prev.map(b => (b.ref === updated.ref ? updated : b)));
  };

  const run = async (
    label: string,
    key: string,
    fn: () => Promise<unknown>
  ) => {
    setBusy(key);
    try {
      const result = await fn();
      if (result && typeof result === "object" && "ref" in result) {
        merge(result as Parameters<typeof bookingsFromDtos>[0][number]);
      }
      toast.success(label);
    } catch (err) {
      toast.error(
        err instanceof LogisticsApiError
          ? err.message
          : `Could not ${label.toLowerCase()}`
      );
    } finally {
      setBusy(null);
    }
  };

  const input =
    "h-10 w-full rounded-xl border border-border bg-card px-3 text-sm";

  return (
    <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">
          Admin actions
        </div>
        {live && routeKnown && submissionRoute && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Route className="h-3.5 w-3.5" /> Would submit via
            <StatusBadge tone={ROUTE_TONE[submissionRoute.route]}>
              {ROUTE_LABEL[submissionRoute.route]}
            </StatusBadge>
          </div>
        )}
      </div>

      {!live && (
        <p className="mt-2 text-xs text-muted-foreground">
          This is sample data with no platform record, so these actions are
          disabled.
        </p>
      )}

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {/* MBL */}
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Master Bill of Lading
          </label>
          <div className="flex gap-1.5">
            <input
              value={mbl}
              onChange={e => setMbl(e.target.value)}
              placeholder="MBL number"
              disabled={!live}
              className={input}
            />
            <button
              disabled={!live || !mbl || busy === "mbl"}
              onClick={() =>
                run("MBL recorded", "mbl", () => supplyMbl(ref, mbl)).then(() =>
                  setMbl("")
                )
              }
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              <FileSignature className="h-3.5 w-3.5" /> Save
            </button>
          </div>
        </div>

        {/* Carrier submission */}
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Record carrier submission
          </label>
          <div className="flex gap-1.5">
            <select
              value={route}
              onChange={e =>
                setRoute(e.target.value as SubmissionRoute["route"])
              }
              disabled={!live}
              className={input}
            >
              <option value="manual">Manual / email</option>
              <option value="api">Carrier API</option>
              <option value="inttra">INTTRA</option>
            </select>
            <button
              disabled={!live || busy === "submit"}
              onClick={() =>
                run("Carrier submission recorded", "submit", () =>
                  recordCarrierSubmission(ref, {
                    route,
                    ...(note ? { note } : {}),
                  })
                )
              }
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </div>
          <input
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Optional note"
            disabled={!live}
            className={`${input} mt-2`}
          />
        </div>

        {/* Cancel */}
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Cancel booking
          </label>
          <div className="flex gap-1.5">
            <input
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Reason"
              disabled={!live || cancelled}
              className={input}
            />
            <button
              disabled={!live || cancelled || busy === "cancel"}
              onClick={() =>
                run("Booking cancelled", "cancel", () =>
                  cancelBooking(ref, reason || undefined)
                )
              }
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-destructive px-3 text-xs font-bold text-white disabled:opacity-50"
            >
              <Ban className="h-3.5 w-3.5" /> Cancel
            </button>
          </div>
          {cancelled && (
            <p className="mt-1 text-[10px] text-muted-foreground">
              This booking is already cancelled.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
