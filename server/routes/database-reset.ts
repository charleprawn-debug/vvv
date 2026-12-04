import { randomBytes, createHash } from "node:crypto";
import { Router } from "express";
import { and, eq, gt, lt, lte, notInArray, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import { adminResetChallengesTable, adminsTable, usersTable } from "@workspace/db";
import { requireSuperAdmin } from "../lib/auth";

const router = Router();
const prepareSchema = z.object({ preservePlatforms: z.boolean().default(false) });
const confirmationSchema = z.object({
  challengeToken: z.string().regex(/^[a-f0-9]{63}[01]$/i),
});
const RESET_DELAY_MS = 15_000;
const CHALLENGE_TTL_MS = 5 * 60_000;

class InvalidResetChallengeError extends Error {}
class AdminNoLongerAuthorizedError extends Error {}

const clearApplicationTablesSql = (preservePlatforms: boolean) => `
DO $$
DECLARE target_table RECORD;
BEGIN
  FOR target_table IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT IN ('users', 'admins', '__drizzle_migrations', 'drizzle_migrations')
      ${preservePlatforms ? "AND tablename NOT IN ('platforms', 'reward_settings')" : ""}
  LOOP
    EXECUTE format('TRUNCATE TABLE %I.%I RESTART IDENTITY CASCADE', 'public', target_table.tablename);
  END LOOP;
END $$;
`;

router.post("/admin/database-reset/prepare", requireSuperAdmin, async (req, res) => {
  const parsed = prepareSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid reset options." });
    return;
  }

  const userId = req.userId!;
  const now = new Date();
  await db.delete(adminResetChallengesTable).where(lt(adminResetChallengesTable.expiresAt, now));
  await db.delete(adminResetChallengesTable).where(eq(adminResetChallengesTable.userId, userId));

  // Keep 252 bits of entropy and encode the selected preservation mode in the
  // final bit. Hashing the full token binds that choice to the safety challenge.
  const challengeToken = `${randomBytes(32).toString("hex").slice(0, 63)}${parsed.data.preservePlatforms ? "1" : "0"}`;
  const tokenHash = createHash("sha256").update(challengeToken).digest("hex");
  const expiresAt = new Date(now.getTime() + CHALLENGE_TTL_MS);
  await db.insert(adminResetChallengesTable).values({ userId, tokenHash, createdAt: now, expiresAt });

  res.json({
    challengeToken,
    issuedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    delaySeconds: RESET_DELAY_MS / 1000,
    preservePlatforms: parsed.data.preservePlatforms,
  });
});

router.post("/admin/database-reset/confirm", requireSuperAdmin, async (req, res) => {
  const parsed = confirmationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "A valid reset confirmation token is required." });
    return;
  }

  const tokenHash = createHash("sha256").update(parsed.data.challengeToken).digest("hex");
  const now = new Date();
  const earliestAllowedTime = new Date(now.getTime() - RESET_DELAY_MS);

  try {
    const result = await db.transaction(async (tx) => {
      const [challenge] = await tx
        .delete(adminResetChallengesTable)
        .where(and(
          eq(adminResetChallengesTable.userId, req.userId!),
          eq(adminResetChallengesTable.tokenHash, tokenHash),
          lte(adminResetChallengesTable.createdAt, earliestAllowedTime),
          gt(adminResetChallengesTable.expiresAt, now),
        ))
        .returning({ id: adminResetChallengesTable.id });
      if (!challenge) throw new InvalidResetChallengeError();

      const adminUsers = await tx.select({ userId: adminsTable.userId }).from(adminsTable).for("update");
      if (!adminUsers.some((record) => record.userId === req.userId)) {
        throw new AdminNoLongerAuthorizedError();
      }

      const preservePlatforms = parsed.data.challengeToken.endsWith("1");
      // All public application tables are cleared in this transaction. Admin rows and their
      // linked user accounts, plus database migration metadata, are deliberately preserved.
      // Platform records include postback configuration/secrets and per-platform shares;
      // reward_settings carries the global share, so both are excluded together on request.
      await tx.execute(sql.raw(clearApplicationTablesSql(preservePlatforms)));

      const adminUserIds = adminUsers.map((record) => record.userId);
      const deletedUsers = await tx
        .delete(usersTable)
        .where(notInArray(usersTable.id, adminUserIds))
        .returning({ id: usersTable.id });

      return {
        deletedUsers: deletedUsers.length,
        preservedAdminAccounts: adminUsers.length,
        preservedPlatforms: preservePlatforms,
      };
    });

    res.json({
      message: result.preservedPlatforms
        ? "Database reset completed. Admin accounts and offerwall settings were preserved."
        : "Database reset completed. Admin accounts were preserved.",
      ...result,
    });
  } catch (error) {
    if (error instanceof AdminNoLongerAuthorizedError) {
      res.status(403).json({ error: "A current super admin account is required to run this reset." });
      return;
    }
    if (error instanceof InvalidResetChallengeError) {
      res.status(409).json({ error: "The confirmation is invalid, expired, or the 15-second wait is not complete. Start again." });
      return;
    }
    throw error;
  }
});

export default router;
