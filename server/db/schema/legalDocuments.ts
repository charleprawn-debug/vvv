import { pgEnum, pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const legalDocumentKeyEnum = pgEnum("legal_document_key", ["privacy", "terms"]);

export const legalDocumentsTable = pgTable("legal_documents", {
  id: serial("id").primaryKey(),
  key: legalDocumentKeyEnum("key").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  version: integer("version").notNull().default(1),
  updatedBy: integer("updated_by").references(() => usersTable.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type LegalDocument = typeof legalDocumentsTable.$inferSelect;
