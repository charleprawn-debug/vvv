import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-logo";

export default function NotFound() {
  return (
    <div className="sky-dots grid min-h-screen place-items-center bg-background px-5">
      <div className="max-w-md text-center">
        <BrandMark className="mx-auto h-14 w-14" />
        <p className="mt-8 font-display text-8xl font-extrabold text-sky-500/40">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-foreground">This page wandered off</h1>
        <p className="mt-2 text-muted-foreground">The page you're looking for doesn't exist or has moved.</p>
        <Link href="/"><Button className="sky-gradient mt-8 h-12 rounded-full border-0 px-7 font-bold">Take me home</Button></Link>
      </div>
    </div>
  );
}
