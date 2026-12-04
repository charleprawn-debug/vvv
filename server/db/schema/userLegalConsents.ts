import { pgTable, serial, integer, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const userLegalConsentsTable = pgTable("user_legal_consents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  privacyVersion: integer("privacy_version").notNull(),
  termsVersion: integer("terms_version").notNull(),
  acceptedAt: timestamp("accepted_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("user_legal_consents_user_versions_idx").on(table.userId, table.privacyVersion, table.termsVersion),
  index("user_legal_consents_accepted_at_idx").on(table.acceptedAt),
]);

export type UserLegalConsent = typeof userLegalConsentsTable.$inferSelect;
