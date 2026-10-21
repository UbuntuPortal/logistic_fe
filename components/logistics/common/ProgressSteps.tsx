import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProgressSteps({
  steps,
  current,
  className,
}: {
  steps: string[];
  current: number;
  className?: string;
}) {
  return (
    <div className={cn("flex w-full items-center gap-2", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex flex-1 items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold transition",
                  done && "border-success bg-success text-success-foreground",
                  active &&
                    "border-primary bg-primary text-primary-foreground shadow-elevated",
                  !done &&
                    !active &&
                    "border-border bg-card text-muted-foreground"
                )}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  "hidden whitespace-nowrap text-[11px] font-medium sm:block",
                  active || done ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mt-[-18px] h-0.5 flex-1 rounded-full transition",
                  done ? "bg-success" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
