import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
// Ensure large PDFs don't cause content size errors
app.use(express.json({ limit: "50mb" }));

const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

import chatHandler from "./api/chat.mjs";
app.post("/api/chat", chatHandler);

import summarizeHandler from "./api/summarize.mjs";
app.post("/api/summarize", summarizeHandler);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 App running locally at: http://localhost:${PORT}`);
  console.log(`🔒 Environment keys initialized successfully!`);
});
