import { cn } from "@/lib/utils";

export type Tone =
  | "purple"
  | "teal"
  | "amber"
  | "green"
  | "red"
  | "navy"
  | "slate";

const toneClasses: Record<Tone, string> = {
  purple: "bg-primary/10 text-primary border-primary/20",
  teal: "bg-teal/10 text-teal border-teal/20",
  amber: "bg-warning/15 text-warning-foreground border-warning/30",
  green: "bg-success/15 text-success border-success/30",
  red: "bg-destructive/10 text-destructive border-destructive/20",
  navy: "bg-navy/10 text-navy border-navy/20",
  slate: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  children,
  tone = "slate",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
