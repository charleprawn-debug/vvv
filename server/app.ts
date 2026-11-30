import express, { type Express } from "express";
import cors from "cors";
import path from "path";
import pinoHttp from "pino-http";
import multer from "multer";
import router from "./routes";
import postbackRouter from "./routes/postback";
import { logger } from "./lib/logger";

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
  app.use(express.static(staticDir));
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}

export default app;
