import express from "express";
import cors from "cors";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import txRoutes from "./routes/transactions.js";
import budgetRoutes from "./routes/budgets.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Make sure MongoDB is connected before any data route runs
app.use("/api", async (_req, _res, next) => {
  try { await connectDB(); next(); } catch (e) { next(e); }
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", txRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, _req, res, _next) => {
  const status = err.name === "ValidationError" || err.name === "CastError" ? 400 : err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 && !err.expose ? "Server error (is MongoDB reachable?)" : err.message });
});

export default app;
