import { useEffect, useState } from "react";
import { useListPlatforms, useGetMe } from "@workspace/api-client-react";
import { ArrowUpRight, Check, Gamepad2, Layers3, Maximize2, Minimize2, Timer, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Layout } from "@/components/layout";

function buildOfferUrl(template: string, userId: number) {
  return template
    .replace(/\{USER_ID\}/g, String(userId))
    .replace(/\[USER_ID\]/g, String(userId))
    .replace(/%7BUSER_ID%7D/g, String(userId));
}

export default function Platforms() {
  const { data: platformsData, isLoading: loadingPlatforms } = useListPlatforms();
  const { data: user } = useGetMe();
  const platforms = platformsData?.platforms ?? [];
  const [selectedPlatform, setSelectedPlatform] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!platforms.length || selectedPlatform) return;
    setSelectedPlatform(
      platforms.find((p: any) => p.placement === "homepage" && p.apiEndpoint && p.isEnabled) ??
        platforms.find((p: any) => p.apiEndpoint && p.isEnabled) ??
        null,
    );
  }, [platforms, selectedPlatform]);

  const getOfferUrl = (platform: any) =>
    !platform?.apiEndpoint || !user?.id ? platform?.apiEndpoint : buildOfferUrl(platform.apiEndpoint, user.id);

  return (
    <Layout>
      <div className="space-y-6">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-extrabold text-muted-foreground">Your options</p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-950">Pick a platform</h2>
            </div>
            <Layers3 className="h-5 w-5 text-primary" />
          </div>

          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
            {loadingPlatforms ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[76px] min-w-[220px] rounded-xl" />) : platforms.length === 0 ? (
              <div className="w-full rounded-xl bg-secondary px-5 py-12 text-center">
                <Zap className="mx-auto h-7 w-7 text-primary" />
                <p className="mt-3 font-bold">No platforms yet</p>
                <p className="mt-1 text-xs text-muted-foreground">Check back soon.</p>
              </div>
            ) : platforms.map((platform: any) => {
              const active = selectedPlatform?.id === platform.id;
              const hasUrl = Boolean(platform.apiEndpoint);
              return (
                <button
                  key={platform.id}
                  type="button"
                  disabled={!hasUrl}
                  onClick={() => hasUrl && setSelectedPlatform(platform)}
                  className={`group relative min-w-[220px] shrink-0 rounded-xl border p-3 text-start transition-all ${active ? "border-primary bg-blue-50" : hasUrl ? "border-border bg-white hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/50" : "border-border bg-slate-50 opacity-55"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-blue-100 text-primary">
                      {platform.logoUrl ? <img src={platform.logoUrl} alt="" className="h-full w-full object-cover" /> : <Gamepad2 className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-slate-900">{platform.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{hasUrl ? "Ready for you" : "Coming soon"}</p>
                    </div>
                    {hasUrl && <span className={`grid h-8 w-8 place-items-center rounded-full ${active ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`}><ArrowUpRight className="h-4 w-4" /></span>}
                  </div>
                  {active && <div className="absolute bottom-0 start-4 end-4 h-1 rounded-t-full bg-primary" />}
                </button>
              );
            })}
          </div>

          <div className={`${isExpanded ? "fixed inset-0 z-50 flex flex-col rounded-none" : "overflow-hidden rounded-2xl"} border border-border bg-white shadow-sm`}>
            <div className="flex shrink-0 flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-3">
                <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-primary">
                  <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {selectedPlatform?.logoUrl ? <img src={selectedPlatform.logoUrl} alt="" className="h-6 w-6 rounded object-cover" /> : <Gamepad2 className="h-5 w-5" />}
                </div>
                <div>
                  <h2 className="font-extrabold text-slate-950">{selectedPlatform?.name ?? "Your earning space"}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">{selectedPlatform ? "Selected platform · Live" : "Select a platform to begin"}</p>
                </div>
              </div>
              {selectedPlatform && (
                <div className="flex items-center gap-3">
                  <span className="hidden items-center gap-1.5 text-xs font-bold text-emerald-600 sm:flex"><Check className="h-3.5 w-3.5" /> Secure session</span>
                  <button
                    type="button"
                    onClick={() => setIsExpanded((expanded) => !expanded)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold text-primary hover:bg-blue-50"
                    title={isExpanded ? "Restore frame" : "Expand frame"}
                    aria-label={isExpanded ? "Restore frame" : "Expand frame"}
                  >
                    {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    {isExpanded ? "Restore" : "Expand"}
                  </button>
                </div>
              )}
            </div>
            {selectedPlatform && getOfferUrl(selectedPlatform) ? (
              <iframe
                key={selectedPlatform.id}
                src={getOfferUrl(selectedPlatform)}
                className={isExpanded ? "min-h-0 w-full flex-1 border-0" : "block min-h-[560px] w-full border-0"}
                style={isExpanded ? undefined : { height: "min(900px, 88vh)" }}
                allow="fullscreen"
                title={selectedPlatform.name}
              />
            ) : (
              <div className="grid min-h-[420px] place-items-center px-8 py-16 text-center">
                <div>
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-blue-50 text-primary"><Timer className="h-7 w-7" /></div>
                  <h3 className="mt-5 text-lg font-extrabold text-slate-950">Your next opportunity starts here</h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Choose one of the platforms above and we will open your personalized earning feed.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}
