import type { ReactNode } from "react";

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string; strength?: number }) {
  return <div className={className}>{children}</div>;
}

export function Reveal({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function RevealOnView({ children, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={className}>{children}</div>;
}
