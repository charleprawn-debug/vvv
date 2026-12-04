import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import { legalDocumentVersionsTable, legalDocumentsTable } from "@workspace/db";
import { requireAdmin } from "../lib/auth";
import { ensureLegalDocuments } from "../lib/legal-documents";

const router = Router();
const legalKeySchema = z.enum(["privacy", "terms"]);
const updateDocumentSchema = z.object({
  title: z.string().trim().min(3).max(160),
  content: z.string().trim().min(10).max(100_000),
});

function formatDocument(document: typeof legalDocumentsTable.$inferSelect) {
  return {
    key: document.key,
    title: document.title,
    content: document.content,
    version: document.version,
    updatedAt: document.updatedAt.toISOString(),
  };
}

router.get("/legal-documents", async (_req, res) => {
  const documents = await ensureLegalDocuments();
  res.json({ documents: documents.map(formatDocument) });
});

router.get("/admin/legal-documents", requireAdmin, async (_req, res) => {
  const documents = await ensureLegalDocuments();
  res.json({ documents: documents.map(formatDocument) });
});

router.patch("/admin/legal-documents/:key", requireAdmin, async (req, res) => {
  const keyResult = legalKeySchema.safeParse(req.params.key);
  const bodyResult = updateDocumentSchema.safeParse(req.body);
  if (!keyResult.success || !bodyResult.success) {
    res.status(400).json({ error: "Enter a title and document content (up to 100,000 characters)." });
    return;
  }

  await ensureLegalDocuments();
  const { title, content } = bodyResult.data;
  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(legalDocumentsTable)
      .where(eq(legalDocumentsTable.key, keyResult.data))
      .limit(1)
      .for("update");
    if (!existing) return { notFound: true as const };
    if (title === existing.title && content === existing.content) {
      return { notFound: false as const, document: existing };
    }

    const [updated] = await tx
      .update(legalDocumentsTable)
      .set({
        title,
        content,
        version: sql`${legalDocumentsTable.version} + 1`,
        updatedBy: req.userId!,
        updatedAt: new Date(),
      })
      .where(eq(legalDocumentsTable.key, keyResult.data))
      .returning();

    await tx.insert(legalDocumentVersionsTable).values({
      documentKey: updated.key,
      version: updated.version,
      title: updated.title,
      content: updated.content,
      updatedBy: updated.updatedBy,
      createdAt: updated.updatedAt,
    }).onConflictDoNothing({ target: [legalDocumentVersionsTable.documentKey, legalDocumentVersionsTable.version] });

    return { notFound: false as const, document: updated };
  });

  if (result.notFound) {
    res.status(404).json({ error: "Legal document not found" });
    return;
  }
  res.json({ document: formatDocument(result.document) });
});

export default router;
