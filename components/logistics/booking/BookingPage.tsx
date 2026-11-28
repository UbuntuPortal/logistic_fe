"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ship, Plane, ArrowRight, ArrowLeft } from "lucide-react";
import { ShippingFlow } from "./ShippingFlow";
import { AirlineFlow } from "./AirlineFlow";
import { useLogisticsBasePath } from "@/lib/logistics/useLogisticsBasePath";

type Mode = "shipping" | "airline";

export default function BookingPage() {
  const [mode, setMode] = useState<Mode | null>(null);
  const basePath = useLogisticsBasePath();
  const router = useRouter();
  const goHome = () => router.push(basePath);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 lg:px-8">
      {mode === "shipping" && <ShippingFlow onClose={goHome} />}
      {mode === "airline" && <AirlineFlow onClose={goHome} />}

      {!mode && (
        <div>
          <button
            onClick={goHome}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </button>
          <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
            <h2 className="text-2xl font-black text-foreground">New Booking</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose your transport mode
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <button
                onClick={() => setMode("shipping")}
                className="group rounded-2xl border border-border bg-card p-6 text-left transition hover:border-primary hover:shadow-elevated"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-teal/10 text-teal">
                  <Ship className="h-6 w-6" />
                </div>
                <div className="mt-4 text-lg font-bold text-foreground">
                  Shipping Line
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  FCL · LCL · RoRo · Breakbulk · Project Cargo
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  View available carriers{" "}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </button>
              <button
                onClick={() => setMode("airline")}
                className="group rounded-2xl border border-border bg-card p-6 text-left transition hover:border-primary hover:shadow-elevated"
              >
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Plane className="h-6 w-6" />
                </div>
                <div className="mt-4 text-lg font-bold text-foreground">
                  Airline Cargo
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  General cargo · Perishables · Charter · Special cargo
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  Submit cargo enquiry{" "}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </button>
            </div>
            <div className="mt-6 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning-foreground">
              All bookings are reviewed and confirmed by the Ubuntu Africa team
              within 4 business hours.
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <button
                onClick={goHome}
                className="text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <div className="text-[11px] text-muted-foreground">
                © 2026 Ubuntu Africa. All rights reserved.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
