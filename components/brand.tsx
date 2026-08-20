import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export function ShieldMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[22%] bg-forest p-[9%]",
        className,
      )}
    >
      <span className="grid h-full w-full place-items-center rounded-[28%] bg-gold text-forest">
        <Shield className="h-[58%] w-[58%]" strokeWidth={2.4} />
      </span>
    </span>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <ShieldMark className="h-9 w-9" />
      <span className="leading-tight">
        <span className={cn("block font-semibold tracking-tight", light ? "text-white" : "text-ink")}>
          SchoolShield
        </span>
        <span className={cn("block text-[11px] font-medium uppercase tracking-[0.18em]", light ? "text-white/70" : "text-forest/70")}>
          Every child accounted for
        </span>
      </span>
    </span>
  );
}
