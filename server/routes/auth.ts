import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  balancesTable,
  adminsTable,
  userLegalConsentsTable,
  legalDocumentsTable,
} from "@workspace/db";
import { asc, eq, or } from "drizzle-orm";
import {
  RegisterBody,
  LoginBody,
  ForgotPasswordBody,
  ResetPasswordBody,
} from "@workspace/api-zod";
import {
  signToken,
  hashPassword,
  comparePassword,
  requireAuth,
} from "../lib/auth";
import { sendPasswordResetEmail } from "../lib/email";
import { ensureLegalDocuments } from "../lib/legal-documents";
import crypto from "crypto";

const router = Router();

class LegalVersionChangedError extends Error {}

function formatUser(
  user: typeof usersTable.$inferSelect,
  adminRecord?: typeof adminsTable.$inferSelect | null
) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    status: user.status,
    isAdmin: !!adminRecord?.isActive,
    isSuperAdmin:
      adminRecord?.role === "super_admin" && adminRecord?.isActive === true,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    const missingConsent = parsed.error.issues.some((issue) => issue.path[0] === "acceptedLegal");
    res.status(400).json({ error: missingConsent ? "You must agree to the Terms of Use and Privacy Policy to register" : "Invalid input" });
    return;
  }

  await ensureLegalDocuments();

  const { email, password } = parsed.data;
  const emailName = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 24) || "user";
  let username = parsed.data.username || emailName;

  const [existingEmail] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase()))
    .limit(1);

  if (existingEmail) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const [existingUsername] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.username, username))
    .limit(1);

  if (existingUsername) {
    username = `${emailName}_${crypto.randomBytes(3).toString("hex")}`.slice(0, 30);
  }

  const passwordHash = await hashPassword(password);

  const isAdminEmail =
    email.toLowerCase() === (process.env.ADMIN_EMAIL ?? "").toLowerCase();
  let registration: { user: typeof usersTable.$inferSelect; adminRecord: typeof adminsTable.$inferSelect | undefined };
  try {
    registration = await db.transaction(async (tx) => {
      const currentDocuments = await tx
        .select()
        .from(legalDocumentsTable)
        .orderBy(asc(legalDocumentsTable.key))
        .for("update");
      const privacyDocument = currentDocuments.find((document) => document.key === "privacy");
      const termsDocument = currentDocuments.find((document) => document.key === "terms");
      if (
        !privacyDocument || !termsDocument ||
        parsed.data.privacyVersion !== privacyDocument.version ||
        parsed.data.termsVersion !== termsDocument.version
      ) {
        throw new LegalVersionChangedError();
      }

      const [createdUser] = await tx
        .insert(usersTable)
        .values({
          email: email.toLowerCase(),
          username,
          passwordHash,
          status: "active",
        })
        .returning();

      await tx.insert(balancesTable).values({ userId: createdUser.id }).onConflictDoNothing();
      if (isAdminEmail) {
        await tx.insert(adminsTable)
          .values({ userId: createdUser.id, role: "super_admin", isActive: true })
          .onConflictDoNothing();
      }
      await tx.insert(userLegalConsentsTable).values({
        userId: createdUser.id,
        privacyVersion: privacyDocument.version,
        termsVersion: termsDocument.version,
      });

      const [createdAdmin] = await tx.select().from(adminsTable).where(eq(adminsTable.userId, createdUser.id)).limit(1);
      return { user: createdUser, adminRecord: createdAdmin };
    });
  } catch (error) {
    if (error instanceof LegalVersionChangedError) {
      res.status(409).json({ error: "The legal documents changed. Review the latest versions and accept again." });
      return;
    }
    throw error;
  }

  const { user, adminRecord } = registration;

  const token = signToken({ userId: user.id, email: user.email });

  res.json({ user: formatUser(user, adminRecord), token });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email: loginIdentifier, password } = parsed.data;

  const [user] = await db
    .select()
    .from(usersTable)
    .where(or(eq(usersTable.email, loginIdentifier.toLowerCase()), eq(usersTable.username, loginIdentifier)))
    .limit(1);

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.status === "disabled") {
    res.status(401).json({ error: "Account is disabled" });
    return;
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email });

  const [adminRecord] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.userId, user.id))
    .limit(1);

  res.json({ user: formatUser(user, adminRecord), token });
});

router.post("/auth/logout", (_req, res) => {
  res.json({ message: "Logged out successfully" });
});

router.post("/auth/forgot-password", async (req, res) => {
  const parsed = ForgotPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email } = parsed.data;

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase()))
    .limit(1);

  if (user && user.status === "active") {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    const { passwordResetsTable } = await import("@workspace/db");
    await db.insert(passwordResetsTable).values({
      userId: user.id,
      token,
      expiresAt,
    });

    await sendPasswordResetEmail(email, token).catch(() => {});
  }

  res.json({ message: "If that email exists, a reset link has been sent" });
});

router.post("/auth/reset-password", async (req, res) => {
  const parsed = ResetPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { token, password } = parsed.data;

  const { passwordResetsTable } = await import("@workspace/db");
  const { and } = await import("drizzle-orm");

  const [reset] = await db
    .select()
    .from(passwordResetsTable)
    .where(
      and(
        eq(passwordResetsTable.token, token),
        eq(passwordResetsTable.used, false)
      )
    )
    .limit(1);

  if (!reset) {
    res.status(400).json({ error: "Invalid or expired reset token" });
    return;
  }

  if (new Date() > reset.expiresAt) {
    res.status(400).json({ error: "Reset token has expired" });
    return;
  }

  const passwordHash = await hashPassword(password);

  await db
    .update(usersTable)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(usersTable.id, reset.userId));

  await db
    .update(passwordResetsTable)
    .set({ used: true })
    .where(eq(passwordResetsTable.id, reset.id));

  res.json({ message: "Password reset successfully" });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  res.json(formatUser(req.user!, {
    id: 0,
    userId: req.user!.id,
    role: req.user!.isSuperAdmin ? "super_admin" : "admin",
    permissions: [],
    isActive: req.user!.isAdmin,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
});

export default router;
