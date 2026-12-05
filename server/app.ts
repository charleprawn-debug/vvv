import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import path from "path";
import { readFile } from "node:fs/promises";
import pinoHttp from "pino-http";
import multer from "multer";
import router from "./routes";
import postbackRouter from "./routes/postback";
import { logger } from "./lib/logger";

const SITE_ORIGIN = "https://winzy.online";

const indexablePages: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Winzy Rewards | Play Games, Earn Rewards, Join Free",
    description: "Play games, answer surveys, and discover apps with Winzy. Track rewards in one simple wallet. Join free and explore ways to earn.",
  },
  "/privacy": {
    title: "Privacy Policy | Winzy",
    description: "Read the Winzy Privacy Policy to learn how account information and personal data are handled when using the rewards platform.",
  },
  "/terms": {
    title: "Terms of Use | Winzy",
    description: "Review the Winzy Terms of Use for the rules and conditions that apply when using the Winzy rewards platform.",
  },
};

const appRoutes = new Set([
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/privacy",
  "/terms",
  "/dashboard",
  "/balance",
  "/transactions",
  "/withdraw",
  "/platforms",
  "/settings",
  "/admin",
  "/admin/dashboard",
  "/admin/users",
  "/admin/withdrawals",
  "/admin/platforms",
  "/admin/admins",
  "/admin/verifications",
  "/admin/legal-documents",
  "/admin/database-reset",
]);

function normalizePathname(pathname: string): string {
  const normalized = pathname.replace(/\/+$/, "");
  return normalized || "/";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function createRouteHtml(template: string, pathname: string): string {
  const page = indexablePages[pathname];
  const title = page?.title ?? (appRoutes.has(pathname) ? "Winzy Account" : "Page Not Found | Winzy");
  const description = page?.description ?? "Sign in to your Winzy account to continue.";
  const canonicalUrl = page ? `${SITE_ORIGIN}${pathname}` : undefined;
  const robots = page ? "index, follow" : "noindex, follow";

  const cleanTemplate = template
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["'](?:description|robots|twitter:[^"']+)["'][^>]*\/?\s*>/gi, "")
    .replace(/<meta\s+property=["']og:[^"']+["'][^>]*\/?\s*>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*\/?\s*>/gi, "");

  const metadata = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
  ];

  if (canonicalUrl) {
    const safeUrl = escapeHtml(canonicalUrl);
    metadata.push(`<link rel="canonical" href="${safeUrl}" />`);
    metadata.push('<meta property="og:type" content="website" />');
    metadata.push('<meta property="og:site_name" content="Winzy" />');
    metadata.push(`<meta property="og:title" content="${escapeHtml(title)}" />`);
    metadata.push(`<meta property="og:description" content="${escapeHtml(description)}" />`);
    metadata.push(`<meta property="og:url" content="${safeUrl}" />`);
    metadata.push(`<meta property="og:image" content="${SITE_ORIGIN}/winzy-icon.png" />`);
    metadata.push('<meta name="twitter:card" content="summary_large_image" />');
    metadata.push(`<meta name="twitter:title" content="${escapeHtml(title)}" />`);
    metadata.push(`<meta name="twitter:description" content="${escapeHtml(description)}" />`);
    metadata.push(`<meta name="twitter:image" content="${SITE_ORIGIN}/winzy-icon.png" />`);
  }

  return cleanTemplate.replace(/<\/head>/i, `    ${metadata.join("\n    ")}\n  </head>`);
}

const app: Express = express();

const postbackMultipartParser = multer({
  limits: {
    fieldNameSize: 100,
    fieldSize: 64 * 1024,
    fields: 32,
    files: 0,
  },
}).none();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
          contentType: req.headers["content-type"],
          contentLength: req.headers["content-length"],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.post("/postback/:platformId", postbackMultipartParser);
app.post("/api/postback/:platformId", postbackMultipartParser);

// Mount postback router at root so /file is reachable (before /api and static)
app.use(postbackRouter);

app.use("/api", router);

if (process.env.NODE_ENV === "production") {
  const staticDir = path.join(__dirname, "public");
  const indexFile = path.join(staticDir, "index.html");

  const sendAppPage = async (req: Request, res: Response, next: NextFunction) => {
    const pathname = normalizePathname(req.path);

    try {
      const template = await readFile(indexFile, "utf8");
      const pageHtml = createRouteHtml(template, pathname);
      const isKnownRoute = appRoutes.has(pathname);

      if (!indexablePages[pathname]) {
        res.setHeader("X-Robots-Tag", "noindex, follow");
      }

      res.status(isKnownRoute ? 200 : 404).type("html").send(pageHtml);
    } catch (error) {
      next(error);
    }
  };

  // Handle the home route before static middleware so its canonical metadata is route-specific.
  app.get("/", sendAppPage);
  app.use(express.static(staticDir));
  app.get("/{*splat}", sendAppPage);
}

export default app;
