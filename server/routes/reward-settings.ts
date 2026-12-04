import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import { rewardSettingsTable } from "@workspace/db";
import { requireAdmin } from "../lib/auth";
import { ensureRewardSettings } from "../lib/reward-settings";

const router = Router();
const updateSchema = z.object({
  defaultRewardSharePercent: z.number()
    .min(0, "Share must be at least 0%")
    .max(100, "Share cannot exceed 100%")
    .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-8, "Use up to two decimal places"),
});

router.get("/admin/reward-settings", requireAdmin, async (_req, res) => {
  const settings = await ensureRewardSettings();
  res.json({
    defaultRewardSharePercent: Number(settings?.defaultRewardSharePercent ?? "90.00"),
    updatedAt: settings?.updatedAt.toISOString() ?? null,
  });
});

router.patch("/admin/reward-settings", requireAdmin, async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Enter a percentage between 0 and 100." });
    return;
  }

  await ensureRewardSettings();
  const [settings] = await db.update(rewardSettingsTable).set({
    defaultRewardSharePercent: parsed.data.defaultRewardSharePercent.toFixed(2),
    updatedBy: req.userId!,
    updatedAt: new Date(),
  }).where(eq(rewardSettingsTable.id, 1)).returning();

  res.json({
    defaultRewardSharePercent: Number(settings.defaultRewardSharePercent),
    updatedAt: settings.updatedAt.toISOString(),
  });
});

export default router;
