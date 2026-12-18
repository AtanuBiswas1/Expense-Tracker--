import "dotenv/config";
import { createRequire } from "module";

// Node 25+ removed buffer.SlowBuffer; legacy transitive deps (e.g. buffer-equal-constant-time) read SlowBuffer.prototype
const require = createRequire(import.meta.url);
const bufferMod = require("buffer");
if (!bufferMod.SlowBuffer) {
  bufferMod.SlowBuffer = bufferMod.Buffer;
}

let cachedApp = null;

async function getApp() {
  if (!cachedApp) {
    const mod = await import("./src/app.js");
    cachedApp = mod.app;
  }
  return cachedApp;
}

// Only bind a TCP port in traditional/local environments, not on Vercel serverless
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 8000;
  const { default: connectDB } = await import("./src/db/config.js");
  const app = await getApp();

  connectDB()
    .then((conn) => {
      if (conn) {
        console.log("🚀 Application is fully operational.");
      }
    })
    .catch((err) => {
      console.error("❌ MongoDB connection error:", err.message);
    });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚙️ Server is running and listening on port: ${PORT}`);
  });
}

// Vercel serverless handler: catches and surfaces any startup/module-load error in logs and JSON
export default async function handler(req, res) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error("❌ Serverless function error:", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({
        statusCode: 500,
        success: false,
        message: err?.message || "Serverless function initialization failed",
        code: err?.code,
        stack: err?.stack,
      })
    );
  }
}
