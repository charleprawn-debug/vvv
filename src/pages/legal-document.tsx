import { FileText, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { customFetch } from "@/lib/api-client/custom-fetch";

type LegalDocumentKey = "privacy" | "terms";
export type LegalDocument = {
  key: LegalDocumentKey;
  title: string;
  content: string;
  version: number;
  updatedAt: string;
};
type LegalDocumentResponse = { documents: LegalDocument[] };

export function LegalContent({ content }: { content: string }) {
  const lines = content.replace(/\r/g, "").split("\n");
  const blocks: Array<{ type: "h2" | "h3" | "p" | "ul" | "ol"; content: string[] }> = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }
    if (line.startsWith("## ") || line.startsWith("### ")) {
      blocks.push({ type: line.startsWith("### ") ? "h3" : "h2", content: [line.replace(/^#{2,3}\s+/, "")] });
      index += 1;
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) items.push(lines[index++].replace(/^\s*[-*]\s+/, ""));
      blocks.push({ type: "ul", content: items });
      continue;
    }
    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) items.push(lines[index++].replace(/^\s*\d+[.)]\s+/, ""));
      blocks.push({ type: "ol", content: items });
      continue;
    }
    const paragraph = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^\s*(#{2,3}\s+|[-*]\s+|\d+[.)]\s+)/.test(lines[index])) paragraph.push(lines[index++].trim());
    blocks.push({ type: "p", content: [paragraph.join(" ")] });
  }

  return <div className="space-y-4 text-sm leading-8 text-slate-700 sm:text-[15px]">
    {blocks.map((block, blockIndex) => {
      if (block.type === "h2") return <h2 key={blockIndex} dir="auto" className="border-b border-slate-100 pb-2 pt-3 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{block.content[0]}</h2>;
      if (block.type === "h3") return <h3 key={blockIndex} dir="auto" className="pt-2 text-base font-extrabold text-slate-800">{block.content[0]}</h3>;
      if (block.type === "ul") return <ul key={blockIndex} dir="auto" className="list-disc space-y-1.5 ps-6">{block.content.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>;
      if (block.type === "ol") return <ol key={blockIndex} dir="auto" className="list-decimal space-y-1.5 ps-6">{block.content.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ol>;
      return <p key={blockIndex} dir="auto">{block.content[0]}</p>;
    })}
  </div>;
}

export function PrivacyPolicy() {
  return <LegalDocumentPage documentKey="privacy" />;
}
export function TermsOfUse() {
  return <LegalDocumentPage documentKey="terms" />;
}

function LegalDocumentPage({ documentKey }: { documentKey: LegalDocumentKey }) {
  const query = useQuery({
    queryKey: ["legal-documents"],
    queryFn: () => customFetch<LegalDocumentResponse>("/api/legal-documents"),
    staleTime: 60_000,
  });
  const document = query.data?.documents.find((entry) => entry.key === documentKey);

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b bg-white"><div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6"><Link href="/"><BrandLogo size="sm" /></Link><Link href="/register"><Button variant="outline" className="rounded-xl">Create account</Button></Link></div></header>
    <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 sm:py-12">
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-bold text-blue-700"><span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Winzy legal center</span><Link href={documentKey === "privacy" ? "/terms" : "/privacy"} className="rounded-full border bg-white px-3 py-1.5 text-slate-600 hover:border-blue-200 hover:text-blue-700">{documentKey === "privacy" ? "Terms of Use" : "Privacy Policy"}</Link></div>
      <Card className="overflow-hidden rounded-3xl border-slate-200 shadow-sm">
        <div className="border-b bg-gradient-to-br from-white to-blue-50/70 px-5 py-6 sm:px-8 sm:py-8"><div className="mb-3 inline-flex rounded-xl bg-white p-2.5 text-blue-700 shadow-sm"><FileText className="h-5 w-5" /></div>{query.isLoading ? <Skeleton className="h-9 w-64" /> : <h1 dir="auto" className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{document?.title ?? (documentKey === "privacy" ? "Privacy Policy" : "Terms of Use")}</h1>}<p className="mt-2 text-xs text-slate-500">{document ? `Version ${document.version} · Updated ${new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(document.updatedAt))}` : "The current published document"}</p></div>
        <CardContent className="p-5 sm:p-8">
          {query.isLoading && <div className="space-y-3">{Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-5 w-full" />)}</div>}
          {query.isError && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">The document could not be loaded. Please try again later.</div>}
          {!query.isLoading && !query.isError && document && <LegalContent content={document.content} />}
        </CardContent>
      </Card>
      <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-5"><span>Questions? Use the support contact listed in this document.</span><Link href="/register" className="font-bold text-blue-700 hover:underline">Back to registration</Link></div>
    </main>
    <footer className="border-t bg-white px-4 py-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} Winzy · <Link href="/privacy" className="hover:text-blue-700">Privacy</Link> · <Link href="/terms" className="hover:text-blue-700">Terms</Link></footer>
  </div>;
}
