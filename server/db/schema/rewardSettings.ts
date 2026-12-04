import { integer, numeric, pgTable, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const rewardSettingsTable = pgTable("reward_settings", {
  id: integer("id").primaryKey().default(1),
  defaultRewardSharePercent: numeric("default_reward_share_percent", { precision: 5, scale: 2 }).notNull().default("90.00"),
  updatedBy: integer("updated_by").references(() => usersTable.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
