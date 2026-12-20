import "dotenv/config";
import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import programsRoutes from "./routes/programs.routes.js";
import inscriptionsRoutes from "./routes/inscriptions.routes.js";
import studentsRoutes from "./routes/students.routes.js";
import messagesRoutes from "./routes/messages.routes.js";
import activityPhotosRoutes from "./routes/activityPhotos.routes.js";

const app = express();

const PORT = Number(process.env.PORT ?? 4000);
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "6mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "basma-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/programs", programsRoutes);
app.use("/api/inscriptions", inscriptionsRoutes);
app.use("/api/students", studentsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/activities", activityPhotosRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    err instanceof Error &&
    err.message.startsWith("Origin not allowed by CORS")
  ) {
    res.status(403).json({ error: err.message });
    return;
  }

  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "Internal server error." });
});

async function start(): Promise<void> {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`basma-api listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start basma-api:", err);
  process.exit(1);
});
