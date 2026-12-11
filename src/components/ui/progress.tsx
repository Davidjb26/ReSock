import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
      className={cn(
        "h-1 w-full overflow-hidden rounded-full bg-stone-200/70",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-emerald-600 transition-[width] duration-500",
          barClassName,
        )}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
