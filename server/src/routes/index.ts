import { Router } from "express";
import { healthRouter } from "./health.js";
import { chatRouter } from "./chat.js";

export const router = Router();

router.use("/health", healthRouter);
router.use("/chat", chatRouter);
