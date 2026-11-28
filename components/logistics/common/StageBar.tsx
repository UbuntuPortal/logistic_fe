import { Check } from "lucide-react";
import { STAGE_LABELS, type Stage } from "@/lib/logistics/store";
import { cn } from "@/lib/utils";

export function StageBar({ stage }: { stage: Stage }) {
  return (
    <div className="w-full">
      <div className="relative grid grid-cols-7 gap-1">
        {STAGE_LABELS.map((label, i) => {
          const done = i < stage;
          const active = i === stage;
          return (
            <div key={label} className="flex flex-col items-center text-center">
              <div className="relative w-full">
                {i > 0 && (
                  <div
                    className={cn(
                      "absolute right-1/2 top-3.5 h-0.5 w-full",
                      i <= stage ? "bg-success" : "bg-border"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "relative mx-auto grid h-7 w-7 place-items-center rounded-full border-2 text-[10px] font-bold",
                    done && "border-success bg-success text-white",
                    active &&
                      "animate-pulse border-warning bg-warning text-white",
                    !done &&
                      !active &&
                      "border-border bg-card text-muted-foreground"
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
              </div>
              <div
                className={cn(
                  "mt-2 text-[10px] font-semibold leading-tight",
                  done || active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
