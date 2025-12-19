import { Router } from "express";
import { ChatController } from "../controllers/chatController.js";

const controller = new ChatController();

export const chatRouter = Router();

chatRouter.post("/message", controller.postMessage);
chatRouter.get("/session/:sessionId", controller.getSession);
