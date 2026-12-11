import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { APP_TAGLINE } from "@/lib/constants";

type LogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-24 w-24",
};

export function LionMark({ className, size = "md" }: LogoProps) {
  return (
    <Image
      src="/brand/capi-logo.jpg"
      alt="Logo Capi"
      width={160}
      height={160}
      className={cn(
        "rounded-full object-cover shadow-sm ring-2 ring-brand-200",
        sizes[size],
        className,
      )}
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block text-[1.65rem] leading-none font-semibold tracking-tight text-ink-900",
        className,
      )}
    >
      capi<span className="text-brand-600">.</span>
    </span>
  );
}

export function BrandLockup({
  subtitle = APP_TAGLINE,
  withMark = false,
  showSubtitle = false,
  className,
}: {
  subtitle?: string;
  withMark?: boolean;
  showSubtitle?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      {withMark ? <LionMark size="sm" /> : null}
      <span className="min-w-0">
        <Wordmark />
        {showSubtitle ? (
          <span className="mt-1 block text-[11px] font-medium text-ink-500">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
