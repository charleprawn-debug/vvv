import { cn } from "@/lib/utils";

interface BrandLogoProps { size?: "sm" | "md" | "lg"; tone?: "dark" | "light"; className?: string; showText?: boolean }
const sizeMap = { sm: { mark: "h-8 w-8", text: "text-xl" }, md: { mark: "h-10 w-10", text: "text-2xl" }, lg: { mark: "h-14 w-14", text: "text-4xl" } };

export function BrandMark({ className }: { className?: string }) {
  return <img src="/winzy-icon.png" className={cn("rounded-[28%] object-cover", className)} alt="Winzy" />;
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
