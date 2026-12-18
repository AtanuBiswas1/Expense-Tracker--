import { app } from "./src/app.js";
import "dotenv/config";
import connectDB from "./src/db/config.js";

const PORT = process.env.PORT || 8000;

// Connect to MongoDB (cached across serverless invocations)
connectDB()
  .then((conn) => {
    if (conn) {
      console.log("🚀 Application is fully operational.");
    }
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });

// Only bind a TCP port in traditional/local environments, not on Vercel serverless
if (!process.env.VERCEL) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚙️ Server is running and listening on port: ${PORT}`);
  });
}

export default app;
