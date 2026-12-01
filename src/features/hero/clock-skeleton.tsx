import { cn } from "@/lib/utils";

export function ClockSkeleton({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-block h-[1em] animate-pulse rounded-sm bg-ink/10", className)} />
  );
}
