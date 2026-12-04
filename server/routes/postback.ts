import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import {
  platformsTable,
  usersTable,
  balancesTable,
  transactionsTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { logger } from "../lib/logger";
import { applyRewardShare, getEffectiveRewardSharePercent } from "../lib/reward-settings";
import { createHash, timingSafeEqual } from "node:crypto";
const router = Router();

type PostbackOptions = {
  allowReversals?: boolean;
  signatureVerified?: boolean;
  responseText?: string;
};

/**
 * Generic offerwall postback handler.
 *
 * Supports two URL formats:
 *
 *   1) Standard — /api/postback/{platformId}
 *      https://DOMAIN/api/postback/10?user_id={USER_ID}&amount={AMOUNT}&txid={TXN_ID}&secret={SECRET}
 *
 *   2) Fixed-path — /file  (CPX Research and any platform that uses a fixed URL path)
 *      Platform is identified automatically by matching the hash param against the stored secretKey.
 *      No pid needed — just copy the URL and paste it in the offerwall dashboard.
 *      https://DOMAIN/file?status={status}&trans_id={trans_id}&user_id={user_id}&amount_usd={amount_usd}&hash={secure_hash}
 *
 *      Optional: you may also add &pid={platformId} as a static param to force a specific platform.
 *
 * Param aliases (custom names from platform settings take priority):
 *   user_id  →  uid, user
 *   amount   →  reward, payout, coins, amount_usd, amount_local
 *   txid     →  trans_id, transaction_id, offer_id, tid, oid
 *   secret   →  hash, key, sig
 */

// ─── Shared processing logic ──────────────────────────────────────────────────

async function handlePostback(
  platform: typeof platformsTable.$inferSelect,
  q: Record<string, string>,
  res: Response,
  options: PostbackOptions = {},
) {
  if (!platform.isEnabled) {
    res.status(403).send("ERROR: Platform disabled");
    return;
  }

  // Resolve param values — custom names from platform settings first, then built-in aliases
  const userId =
    (platform.paramUserId ? q[platform.paramUserId] : undefined) ??
    q.user_id ?? q.uid ?? q.user ?? "";

  const rawAmt =
    (platform.paramAmount ? q[platform.paramAmount] : undefined) ??
    q.amount ?? q.reward ?? q.payout ?? q.coins ?? q.amount_usd ?? q.amount_local ?? "";

  const txid =
    (platform.paramTxid ? q[platform.paramTxid] : undefined) ??
    q.txid ?? q.trans_id ?? q.transaction_id ?? q.offer_id ?? q.tid ?? q.oid ?? "";

  const secret = q.secret ?? q.hash ?? q.key ?? q.sig ?? "";

 // FIXED: missing operators (||)
  if (!userId || !rawAmt || !txid) {
    logger.warn({ q, platformId: platform.id }, "Postback: missing required params");
    res.status(400).send("ERROR: Missing required params");
    return;
  }

  const grossAmount = parseFloat(rawAmt);

  // FIXED: missing operators (||)
  if (!Number.isFinite(grossAmount) || grossAmount === 0 || (!options.allowReversals && grossAmount < 0)) {
    logger.warn({ rawAmt }, "Postback: invalid amount");
    res.status(400).send("ERROR: Invalid amount");
    return;
  }

  if (platform.secretKey && !options.signatureVerified) {
    // FIXED: missing operator (||)
    if (!secret || secret !== platform.secretKey) {
      logger.warn({ platformId: platform.id, secret: "***" }, "Postback: invalid secret");
      res.status(403).send("ERROR: Invalid secret");
      return;
    }
  }

  const uid = parseInt(userId);
  if (isNaN(uid)) {
    res.status(400).send("ERROR: Invalid user_id");
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, uid))
    .limit(1);

  if (!user || user.status !== "active") {
    logger.warn({ uid }, "Postback: user not found or not active");
    res.status(404).send("ERROR: User not found");
    return;
  }

  const isReversal = grossAmount < 0;
  let rewardSharePercent = await getEffectiveRewardSharePercent(platform);
  if (isReversal && options.allowReversals) {
    const originalDescription = `[${platform.name}] Offer #${txid}`;
    const [originalTransaction] = await db
      .select({ rewardSharePercent: transactionsTable.rewardSharePercent })
      .from(transactionsTable)
      .where(and(
        eq(transactionsTable.userId, uid),
        eq(transactionsTable.description, originalDescription),
        eq(transactionsTable.type, "earning"),
      ))
      .limit(1);
    // Reverse the share the user actually received, not today's setting. Older
    // transactions predate share tracking and were credited at 100%.
    rewardSharePercent = originalTransaction?.rewardSharePercent == null
      ? originalTransaction ? 100 : rewardSharePercent
      : Number(originalTransaction.rewardSharePercent);
  }
  const userAmount = applyRewardShare(grossAmount, rewardSharePercent);
  const description = `[${platform.name}] ${isReversal ? "Reversal" : "Offer"} #${txid}`;
  const [duplicate] = await db
    .select({ id: transactionsTable.id })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, uid),
        eq(transactionsTable.description, description),
      ),
    )
    .limit(1);

  if (duplicate) {
    logger.info({ uid, txid }, "Postback: duplicate transaction, ignoring");
    res.send(options.responseText ?? "OK");
    return;
  }

  await db.transaction(async (tx) => {
    let [balance] = await tx
      .select()
      .from(balancesTable)
      .where(eq(balancesTable.userId, uid))
      .limit(1);

    if (!balance) {
      [balance] = await tx
        .insert(balancesTable)
        .values({ userId: uid })
        .returning();
    }

    const before = parseFloat(balance.balance);
    const after  = before + userAmount;

    await tx
      .update(balancesTable)
      .set({
        balance:      after.toFixed(8),
        totalEarned:  (parseFloat(balance.totalEarned) + userAmount).toFixed(8),
        updatedAt:    new Date(),
      })
      .where(eq(balancesTable.userId, uid));

    await tx.insert(transactionsTable).values({
      userId:        uid,
      type:          isReversal ? "refund" : "earning",
      amount:        userAmount.toFixed(8),
      grossAmount:   grossAmount.toFixed(8),
      rewardSharePercent: rewardSharePercent.toFixed(2),
      balanceBefore: before.toFixed(8),
      balanceAfter:  after.toFixed(8),
      description,
      status:        "completed",
    });
  });

  logger.info({ uid, grossAmount, userAmount, rewardSharePercent, platform: platform.name, txid }, "Postback: credited");
  res.send(options.responseText ?? "OK");
}


// ─── Helper: load platform by ID ─────────────────────────────────────────────

async function loadPlatformById(
  platformId: number,
  res: Response,
): Promise<typeof platformsTable.$inferSelect | null> {
  const [platform] = await db
    .select()
    .from(platformsTable)
    .where(eq(platformsTable.id, platformId))
    .limit(1);

  if (!platform) {
    logger.warn({ platformId }, "Postback: platform not found");
    res.status(404).send("ERROR: Platform not found");
    return null;
  }

  return platform;
}

// ─── Route 1: /api/postback/:platformId  (standard) ──────────────────────────

// POST supports OfferY's signed server-to-server callback. GET below remains
// unchanged for existing offerwalls. Other POST integrations may use the same
// generic user_id/amount/txid/secret parameters as the GET route.
router.post("/postback/:platformId", async (req: Request, res: Response) => {
  const platformId = parseInt(req.params.platformId as string);
  if (isNaN(platformId)) {
    res.status(400).send("ERROR: Invalid platform");
    return;
  }

  const platform = await loadPlatformById(platformId, res);
  if (!platform) return;

  if (platform.postbackMethod !== "post") {
    res.status(405).send("ERROR: This platform is configured for GET postbacks");
    return;
  }

  const submitted = { ...req.query, ...(req.body ?? {}) } as Record<string, unknown>;
  const q = Object.fromEntries(
    Object.entries(submitted).map(([key, value]) => [
      key,
      typeof value === "string" || typeof value === "number" ? String(value) : "",
    ]),
  ) as Record<string, string>;
  const caseInsensitiveValues = new Map(
    Object.entries(q).map(([key, value]) => [key.toLowerCase(), value]),
  );
  const readParam = (name: string) => q[name] || caseInsensitiveValues.get(name.toLowerCase()) || "";
  const mappedValue = (configuredName: string | null, ...aliases: string[]) => {
    const configuredValue = configuredName ? readParam(configuredName) : "";
    return configuredValue || aliases.map(readParam).find(Boolean) || "";
  };

  const isOfferY = /offery/i.test(platform.name) || /offery\.io/i.test(platform.apiEndpoint ?? "");
  if (isOfferY && readParam("debug") === "1") {
    // OfferY dashboard/debug checks must be acknowledged without crediting a balance.
    logger.info({ platformId }, "OfferY debug postback acknowledged without credit");
    res.send("ok");
    return;
  }

  // Generic POST uses the existing aliases; OfferY POST is selected when its
  // configured signature field is present and always receives an "ok" reply.
  const signature = mappedValue(platform.paramSignature, "signature", "sig");
  if (!signature) {
    const subId = mappedValue(platform.paramUserId, "subId", "user_id", "uid", "user");
    const transId = mappedValue(platform.paramTxid, "transId", "txid", "trans_id", "transaction_id");
    const reward = mappedValue(platform.paramAmount, "reward", "amount", "payout");
    if (isOfferY && subId && reward && !transId) {
      // OfferY's dashboard test sends only SubID and Payout. Acknowledge it
      // without crediting any balance; real callbacks require signature+txid.
      logger.info({ platformId }, "OfferY test postback acknowledged without credit");
      res.send("ok");
      return;
    }
    await handlePostback(platform, q, res, { responseText: "ok" });
    return;
  }

  const subId = mappedValue(platform.paramUserId, "subId", "user_id", "uid", "user");
  const transId = mappedValue(platform.paramTxid, "transId", "txid", "trans_id", "transaction_id");
  const reward = mappedValue(platform.paramAmount, "reward", "amount", "payout");
  const status = mappedValue(platform.paramStatus, "status");
  if (!platform.secretKey || !subId || !transId || !reward || !signature || !status) {
    res.status(400).send("ERROR: Missing OfferY postback fields or secret");
    return;
  }

  const expected = createHash("md5")
    .update(`${subId}${transId}${reward}${platform.secretKey}`)
    .digest("hex");
  const expectedBytes = Buffer.from(expected, "hex");
  const receivedBytes = /^[a-fA-F0-9]{32}$/.test(signature)
    ? Buffer.from(signature, "hex")
    : Buffer.alloc(0);
  if (
    receivedBytes.length !== expectedBytes.length ||
    !timingSafeEqual(receivedBytes, expectedBytes)
  ) {
    logger.warn({ platformId }, "OfferY postback: invalid signature");
    res.status(403).send("ERROR: Invalid signature");
    return;
  }

  if (q.debug === "1") {
    res.send("ok");
    return;
  }

  const rewardAmount = Number(reward);
  if (!Number.isFinite(rewardAmount) || rewardAmount <= 0 || !["1", "2"].includes(status)) {
    res.status(400).send("ERROR: Invalid reward or status");
    return;
  }

  const amount = status === "2" ? String(-Math.abs(rewardAmount)) : reward;
  await handlePostback(
    platform,
    { user_id: subId, amount, txid: transId },
    res,
    { allowReversals: true, signatureVerified: true, responseText: "ok" },
  );
});

router.get("/postback/:platformId", async (req: Request, res: Response) => {
  const platformId = parseInt(req.params.platformId as string);

  if (isNaN(platformId)) {
    logger.warn("Postback: invalid platformId");
    res.status(400).send("ERROR: Invalid platform");
    return;
  }

  const platform = await loadPlatformById(platformId, res);
  if (!platform) return;

  if (platform.postbackMethod !== "get") {
    res.status(405).send("ERROR: This platform is configured for POST postbacks");
    return;
  }

  await handlePostback(platform, req.query as Record<string, string>, res);
});

// ─── Route 2: /file  (CPX Research and platforms using a fixed path) ──────────
//
// Platform is identified in order:
//   1. ?pid={platformId}  — static param you can add to the URL in the offerwall dashboard
//   2. ?hash={secretKey}  — automatic: matches the hash param against stored secretKey
//                           (CPX Research sends the raw security hash — no pid needed)
//
// CPX Research postback URL to paste in dashboard (replace hash with your Security Hash):
//   https://DOMAIN/file?status={status}&trans_id={trans_id}&user_id={user_id}&sub_id={subid}&sub_id_2={subid_2}&amount_local={amount_local}&amount_usd={amount_usd}&offer_id={offer_ID}&hash={secure_hash}&ip_click={ip_click}

router.get("/file", async (req: Request, res: Response) => {
  const q = req.query as Record<string, string>;

  let platform: typeof platformsTable.$inferSelect | null = null;

  // --- Method 1: explicit pid param ---
  const pid = parseInt(q.pid || "");
  if (!isNaN(pid)) {
    platform = await loadPlatformById(pid, res);
    if (!platform) return;
  }

  // --- Method 2: match hash param against stored secretKey (CPX Research, no pid needed) ---
  if (!platform) {
    const hashVal = q.hash ?? q.secret ?? q.key ?? q.sig ?? "";
    if (hashVal) {
      const [found] = await db
        .select()
        .from(platformsTable)
        .where(eq(platformsTable.secretKey, hashVal))
        .limit(1);

      if (found) {
        platform = found;
      }
    }
  }

  if (!platform) {
    logger.warn({ q }, "Postback /file: cannot identify platform");
    res
      .status(400)
      .send(
        "ERROR: Cannot identify platform. " +
        "Either add &pid={PLATFORM_ID} to the URL, " +
        "or make sure the Secret Key in admin matches the hash sent by the offerwall.",
      );
    return;
  }

  if (platform.postbackMethod !== "get") {
    res.status(405).send("ERROR: This platform is configured for POST postbacks");
    return;
  }

  await handlePostback(platform, q, res);
});

export default router;
