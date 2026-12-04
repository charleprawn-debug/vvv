import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  balancesTable,
  withdrawalsTable,
  transactionsTable,
  platformsTable,
} from "@workspace/db";
import { eq, and, gte, inArray, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../lib/auth";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", requireAuth, async (req, res) => {
  const [balance] = await db
    .select()
    .from(balancesTable)
    .where(eq(balancesTable.userId, req.userId!))
    .limit(1);

  const pendingWithdrawals = await db
    .select()
    .from(withdrawalsTable)
    .where(
      and(
        eq(withdrawalsTable.userId, req.userId!),
        inArray(withdrawalsTable.status, ["pending", "approved"])
      )
    );

  const pendingAmount = pendingWithdrawals
    .reduce((sum, w) => sum + parseFloat(w.amount), 0)
    .toFixed(8);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentTxs = await db
    .select()
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        eq(transactionsTable.type, "earning"),
        gte(transactionsTable.createdAt, sevenDaysAgo)
      )
    );

  const recentEarnings = recentTxs
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
    .toFixed(8);

  const completedOffers = await db
    .select({ count: sql<number>`count(*)` })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, req.userId!),
        eq(transactionsTable.type, "earning")
      )
    );

  res.json({
    balance: balance?.balance ?? "0",
    totalEarned: balance?.totalEarned ?? "0",
    totalWithdrawn: balance?.totalWithdrawn ?? "0",
    pendingWithdrawals: pendingAmount,
    completedOffers: Number(completedOffers[0]?.count ?? 0),
    recentEarnings,
  });
});

router.get("/dashboard/admin-analytics", requireAdmin, async (req, res) => {
  const requestedDays = Number(req.query.days ?? 30);
  const days = [7, 30, 90, 365].includes(requestedDays) ? requestedDays : 30;
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const transactionDay = sql<string>`to_char(date_trunc('day', ${transactionsTable.createdAt}), 'YYYY-MM-DD')`;
  const dailyTransactions = await db
    .select({
      day: transactionDay,
      earnings: sql<string>`coalesce(sum(case when ${transactionsTable.type} in ('earning', 'refund') and ${transactionsTable.status} = 'completed' then ${transactionsTable.amount} else 0 end), 0)::text`,
      withdrawals: sql<string>`coalesce(sum(case when ${transactionsTable.type} = 'withdrawal' then abs(${transactionsTable.amount}) else 0 end), 0)::text`,
      transactionCount: sql<number>`count(*)`,
    })
    .from(transactionsTable)
    .where(gte(transactionsTable.createdAt, start))
    .groupBy(transactionDay)
    .orderBy(transactionDay);

  const userDay = sql<string>`to_char(date_trunc('day', ${usersTable.createdAt}), 'YYYY-MM-DD')`;
  const dailyUsers = await db
    .select({ day: userDay, count: sql<number>`count(*)` })
    .from(usersTable)
    .where(gte(usersTable.createdAt, start))
    .groupBy(userDay)
    .orderBy(userDay);

  const source = sql<string>`case when ${transactionsTable.description} like '[%]%' then split_part(split_part(${transactionsTable.description}, ']', 1), '[', 2) else 'Other' end`;
  const sourceRows = await db
    .select({
      name: source,
      amount: sql<string>`coalesce(sum(${transactionsTable.amount}), 0)::text`,
      count: sql<number>`count(*)`,
    })
    .from(transactionsTable)
    .where(and(
      gte(transactionsTable.createdAt, start),
      eq(transactionsTable.type, "earning"),
      eq(transactionsTable.status, "completed"),
    ))
    .groupBy(source)
    .orderBy(desc(sql`sum(${transactionsTable.amount})`));

  const transactionsByDay = new Map(dailyTransactions.map((row) => [row.day, row]));
  const usersByDay = new Map(dailyUsers.map((row) => [row.day, Number(row.count)]));
  const daily = Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getTime() + index * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const row = transactionsByDay.get(date);
    return {
      date,
      earnings: Number(row?.earnings ?? 0),
      withdrawals: Number(row?.withdrawals ?? 0),
      newUsers: usersByDay.get(date) ?? 0,
      transactions: Number(row?.transactionCount ?? 0),
    };
  });

  res.json({
    days,
    daily,
    sources: sourceRows.map((row) => ({
      name: row.name || "Other",
      amount: Number(row.amount ?? 0),
      count: Number(row.count ?? 0),
    })),
    totals: {
      earnings: daily.reduce((sum, row) => sum + row.earnings, 0),
      withdrawals: daily.reduce((sum, row) => sum + row.withdrawals, 0),
      newUsers: daily.reduce((sum, row) => sum + row.newUsers, 0),
      transactions: daily.reduce((sum, row) => sum + row.transactions, 0),
    },
  });
});

router.get("/dashboard/admin-stats", requireAdmin, async (_req, res) => {
  const [totalUsersResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(usersTable);

  const [activeUsersResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(usersTable)
    .where(eq(usersTable.status, "active"));

  const [totalPlatformsResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(platformsTable);

  const [pendingWithdrawalsResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(withdrawalsTable)
    .where(eq(withdrawalsTable.status, "pending"));

  const allBalances = await db.select().from(balancesTable);
  const totalBalance = allBalances
    .reduce((sum, b) => sum + parseFloat(b.balance), 0)
    .toFixed(8);
  const totalWithdrawn = allBalances
    .reduce((sum, b) => sum + parseFloat(b.totalWithdrawn), 0)
    .toFixed(8);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [newUsersTodayResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(usersTable)
    .where(gte(usersTable.createdAt, today));

  const [withdrawalsTodayResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(withdrawalsTable)
    .where(gte(withdrawalsTable.createdAt, today));

  res.json({
    totalUsers: Number(totalUsersResult?.count ?? 0),
    activeUsers: Number(activeUsersResult?.count ?? 0),
    totalPlatforms: Number(totalPlatformsResult?.count ?? 0),
    pendingWithdrawals: Number(pendingWithdrawalsResult?.count ?? 0),
    totalWithdrawnAllTime: totalWithdrawn,
    totalBalanceInSystem: totalBalance,
    newUsersToday: Number(newUsersTodayResult?.count ?? 0),
    withdrawalsToday: Number(withdrawalsTodayResult?.count ?? 0),
  });
});

router.get("/dashboard/recent-activity", requireAuth, async (req, res) => {
  const transactions = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, req.userId!))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(10);

  const activities = transactions.map((t) => ({
    id: t.id,
    type: t.type,
    description: t.description,
    amount: t.amount,
    createdAt: t.createdAt.toISOString(),
  }));

  res.json({ activities });
});

export default router;
