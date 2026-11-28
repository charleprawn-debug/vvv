import { cn } from "@/lib/utils";

interface BrandLogoProps { size?: "sm" | "md" | "lg"; tone?: "dark" | "light"; className?: string; showText?: boolean }
const sizeMap = { sm: { mark: "h-8 w-8", text: "text-xl" }, md: { mark: "h-10 w-10", text: "text-2xl" }, lg: { mark: "h-14 w-14", text: "text-4xl" } };

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="winzy-g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7dd3fc" /><stop offset=".55" stopColor="#0ea5e9" /><stop offset="1" stopColor="#0369a1" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#winzy-g)" />
      <path d="M11 15l6.2 19 6.8-14 6.8 14 6.2-19" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="37.5" cy="10.5" r="3" fill="#fff" />
    </svg>
  );
}

export function BrandLogo({ size = "md", tone = "dark", className, showText = true }: BrandLogoProps) {
  const s = sizeMap[size];
  return (
    <div className={cn("inline-flex select-none items-center gap-2.5", className)} dir="ltr">
      <BrandMark className={cn("shrink-0", s.mark)} />
      {showText && <span className={cn("font-display font-extrabold leading-none tracking-[-0.04em]", s.text, tone === "light" ? "text-white" : "text-foreground")}>winzy</span>}
    </div>
  );
}
export default BrandLogo;
