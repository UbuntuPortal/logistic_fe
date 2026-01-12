import { cn } from "@/lib/utils";

/**
 * Lynuxx* - Skeleton Component
 * Used for loading states throughout the app
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-gray-200", className)}
      {...props}
    />
  );
}

export { Skeleton };
