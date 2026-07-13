import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import analyzeRouter from "./routes/analyze.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { llmConfig } from "./config/llm.js";

const app = express();
const PORT = process.env.PORT || 3001;

const limiter = rateLimit({
  windowMs: 60_000,
  max: Number(process.env.RATE_LIMIT_MAX) || 30,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Handle preflight OPTIONS requests
app.options("*", cors());

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

app.use("/api", analyzeRouter);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    env: {
      llmEnabled: llmConfig.enabled ? "true" : "false",
      groqKey: process.env.GROQ_API_KEY ? "configured" : "missing",
      tavilyKey: process.env.TAVILY_API_KEY ? "configured" : "missing",
      llmModel: llmConfig.model,
      executionMode: llmConfig.executionMode,
    },
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\nInvestment Research Agent API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log("\nEnvironment:");
  console.log(`  LLM Enabled:    ${llmConfig.enabled ? "True" : "False"}`);
  console.log(`  Groq API Key:   ${process.env.GROQ_API_KEY ? "Configured" : "Missing"}`);
  console.log(`  Tavily API Key: ${process.env.TAVILY_API_KEY ? "Configured" : "Missing"}`);
  console.log(`  Groq Model:     ${llmConfig.model}`);
  console.log(`  Execution Mode: ${llmConfig.executionMode}`);
  console.log();
});

export default app;
