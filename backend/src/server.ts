import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authRoute.js";
import idRouter from "./routes/idRoute.js";
import documentRouter from "./routes/documentRoute.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "drishtidoc-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/ids", idRouter);
app.use("/api/forms", documentRouter);

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    const PORT = Number(process.env.PORT) || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`DrishtiDoc backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
