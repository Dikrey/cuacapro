import express from "express";
import { registerRoutes } from "../dist/routes.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const logPath = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (logPath.startsWith("/api")) {
      console.log(`${req.method} ${logPath} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

// Register API routes
await registerRoutes(app);

// Error handling middleware
app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  console.error(`Error ${status}: ${message}`, err);
  res.status(status).json({ message });
});

// Export for Vercel
export default app;