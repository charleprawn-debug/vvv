import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Eye, PencilLine, Save, ShieldCheck, Loader2, RotateCcw } from "lucide-react";
import { AdminLayout as Layout } from "@/components/admin-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { LegalContent, type LegalDocument } from "@/pages/legal-document";
import { customFetch } from "@/lib/api-client/custom-fetch";
import { useToast } from "@/hooks/use-toast";

type DocumentsResponse = { documents: LegalDocument[] };
type SaveResponse = { document: LegalDocument };
type Key = LegalDocument["key"];

export default function AdminLegalDocuments() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [activeKey, setActiveKey] = useState<Key>("privacy");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const query = useQuery({
    queryKey: ["admin-legal-documents"],
    queryFn: () => customFetch<DocumentsResponse>("/api/admin/legal-documents"),
  });
  const activeDocument = query.data?.documents.find((document) => document.key === activeKey);
  const isDirty = Boolean(activeDocument && (title !== activeDocument.title || content !== activeDocument.content));
  const saveMutation = useMutation({
    mutationFn: (payload: { key: Key; title: string; content: string }) =>
      customFetch<SaveResponse>(`/api/admin/legal-documents/${payload.key}`, {
        method: "PATCH",
        body: JSON.stringify({ title: payload.title, content: payload.content }),
      }),
    onSuccess: async ({ document }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-legal-documents"] }),
        queryClient.invalidateQueries({ queryKey: ["legal-documents"] }),
      ]);
      setTitle(document.title);
      setContent(document.content);
      toast({ title: "Document published", description: `Version ${document.version} is now the current version.` });
    },
    onError: (error: any) => toast({ variant: "destructive", title: "Could not save document", description: error?.data?.error ?? error?.message ?? "Please try again." }),
  });

  useEffect(() => {
    if (activeDocument) {
      setTitle(activeDocument.title);
      setContent(activeDocument.content);
      setMode("edit");
    }
  }, [activeDocument?.key, activeDocument?.version]);

  const resetDraft = () => {
    if (!activeDocument) return;
    setTitle(activeDocument.title);
    setContent(activeDocument.content);
  };

  return <Layout>
    <div className="mx-auto max-w-[1450px] space-y-5">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div><div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700"><ShieldCheck className="h-4 w-4" /> Public website content</div><h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Privacy & terms</h1><p className="mt-1 text-sm text-slate-500">Edit the full public documents. New registrations must accept the latest versions.</p></div>
        <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800"><FileText className="h-4 w-4" /> Changes are versioned</div>
      </section>

      <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
        <div className="flex flex-col gap-3 border-b bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex flex-wrap gap-2">
            <DocumentTab active={activeKey === "privacy"} onClick={() => setActiveKey("privacy")} label="Privacy policy" />
            <DocumentTab active={activeKey === "terms"} onClick={() => setActiveKey("terms")} label="Terms of use" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeDocument && <Badge variant="outline" className="rounded-full bg-white px-3 py-1">Current version {activeDocument.version}</Badge>}
            <div className="flex rounded-xl border bg-white p-1">
              <Button size="sm" variant={mode === "edit" ? "default" : "ghost"} className="h-8 rounded-lg gap-1.5" onClick={() => setMode("edit")}><PencilLine className="h-3.5 w-3.5" /> Edit</Button>
              <Button size="sm" variant={mode === "preview" ? "default" : "ghost"} className="h-8 rounded-lg gap-1.5" onClick={() => setMode("preview")}><Eye className="h-3.5 w-3.5" /> Preview</Button>
            </div>
          </div>
        </div>

        {query.isLoading && <CardContent className="space-y-4 p-5"><Skeleton className="h-10 w-full" /><Skeleton className="h-[420px] w-full" /></CardContent>}
        {query.isError && <CardContent className="p-8 text-center text-sm text-rose-600">Unable to load legal documents. Confirm the database migration is applied, then refresh.</CardContent>}
        {activeDocument && !query.isLoading && !query.isError && <>
          {mode === "edit" ? <CardContent className="space-y-4 p-4 sm:p-6">
            <div><label htmlFor="legal-title" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">Document title</label><Input id="legal-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} className="h-11 rounded-xl" /></div>
            <div><div className="mb-1.5 flex items-center justify-between gap-2"><label htmlFor="legal-content" className="text-xs font-bold uppercase tracking-wide text-slate-600">Full document content</label><span className="text-[11px] text-slate-400">{content.length.toLocaleString()} / 100,000</span></div><Textarea id="legal-content" dir="auto" value={content} onChange={(event) => setContent(event.target.value)} maxLength={100_000} className="min-h-[480px] resize-y rounded-xl bg-white font-mono text-sm leading-7" placeholder="Write the complete policy or terms here. Use ## for headings and - for bullet points." /><p className="mt-2 text-xs text-slate-500">Plain text is always safe to publish. Optional formatting: use <code>## Heading</code>, <code>### Subheading</code>, and <code>- item</code>.</p></div>
            <div className="flex flex-col-reverse justify-between gap-3 border-t pt-4 sm:flex-row sm:items-center"><p className="text-xs text-slate-500">Saving a change creates a new version. Existing acceptance records remain attached to the versions users agreed to.</p><div className="flex gap-2"><Button variant="outline" className="rounded-xl gap-2" onClick={resetDraft} disabled={!isDirty || saveMutation.isPending}><RotateCcw className="h-4 w-4" /> Discard</Button><Button className="rounded-xl gap-2" onClick={() => saveMutation.mutate({ key: activeKey, title, content })} disabled={!isDirty || title.trim().length < 3 || content.trim().length < 10 || saveMutation.isPending}>{saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save new version</Button></div></div>
          </CardContent> : <CardContent className="p-5 sm:p-8"><div className="mx-auto max-w-3xl"><div className="mb-6 border-b pb-5"><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Public preview · version {activeDocument.version + (isDirty ? 1 : 0)}</p><h2 dir="auto" className="mt-2 text-2xl font-extrabold text-slate-950">{title || activeDocument.title}</h2></div><LegalContent content={content} /></div></CardContent>}
        </>}
      </Card>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900"><b>Before publishing:</b> These starter documents contain editable placeholders for the legal operator name, contact email, and governing jurisdiction. Replace them with accurate details and have the policies reviewed for the locations where Winzy operates.</div>
    </div>
  </Layout>;
}

function DocumentTab({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return <button onClick={onClick} className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${active ? "bg-blue-700 text-white shadow-sm" : "border bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"}`}>{label}</button>;
}
