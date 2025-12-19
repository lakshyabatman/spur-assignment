import express from "express";
import cors from "cors";
import { router } from "./routes/index.js";

export function createServer() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api", router);

  app.get("/", (_req, res) => {
    res.json({ status: "ok", message: "Spur backend skeleton" });
  });

  return app;
}
