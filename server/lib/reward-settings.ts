import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { rewardSettingsTable } from "@workspace/db";

type PlatformRewardOverride = { rewardSharePercent: string | null };

export async function ensureRewardSettings() {
  await db.insert(rewardSettingsTable)
    .values({ id: 1, defaultRewardSharePercent: "90.00" })
    .onConflictDoNothing({ target: rewardSettingsTable.id });
  const [settings] = await db.select().from(rewardSettingsTable).where(eq(rewardSettingsTable.id, 1)).limit(1);
  return settings;
}

export async function getEffectiveRewardSharePercent(platform: PlatformRewardOverride): Promise<number> {
  if (platform.rewardSharePercent !== null) return Number(platform.rewardSharePercent);
  const settings = await ensureRewardSettings();
  return Number(settings.defaultRewardSharePercent);
}

export function applyRewardShare(grossAmount: number, sharePercent: number): number {
  return Number((grossAmount * sharePercent / 100).toFixed(8));
}
