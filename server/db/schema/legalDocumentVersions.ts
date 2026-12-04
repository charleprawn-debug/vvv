import { index, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { legalDocumentKeyEnum } from "./legalDocuments";

export const legalDocumentVersionsTable = pgTable("legal_document_versions", {
  id: serial("id").primaryKey(),
  documentKey: legalDocumentKeyEnum("document_key").notNull(),
  version: integer("version").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  updatedBy: integer("updated_by").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  uniqueIndex("legal_document_versions_key_version_idx").on(table.documentKey, table.version),
  index("legal_document_versions_created_at_idx").on(table.createdAt),
]);

export type LegalDocumentVersion = typeof legalDocumentVersionsTable.$inferSelect;
