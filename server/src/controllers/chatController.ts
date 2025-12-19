import { Request, Response } from "express";
import { z } from "zod";
import { ChatService } from "../services/chatService.js";
import { MessageSender } from "@prisma/client";
import { handleHttpError } from "../http/handleHttpError.js";

const postMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message too long"),
  sessionId: z.string().uuid().optional(),
});

const paramsWithSessionId = z.object({
  sessionId: z.string().uuid(),
});

export class ChatController {
  constructor(private readonly chatService = new ChatService()) {}

  postMessage = async (req: Request, res: Response) => {
    try {
      const { message, sessionId } = postMessageSchema.parse(req.body);
      const session =
        sessionId !== undefined
          ? await this.chatService.getSession(sessionId, false)
          : await this.chatService.createSession();
      if (!sessionId) {
        console.warn("[chat] created new session", session.id);
      }

      // Store user message
      await this.chatService.addMessage({
        sessionId: session.id,
        sender: MessageSender.user,
        text: message,
      });

      const aiReply = await this.chatService.generateAiReply(session.id);

      await this.chatService.addMessage({
        sessionId: session.id,
        sender: MessageSender.system,
        text: aiReply,
      });

      const updatedSession = await this.chatService.getSession(
        session.id,
        true,
      );

      res.json({
        sessionId: session.id,
        reply: aiReply,
        messages: updatedSession.messages,
      });
    } catch (err) {
      console.error(err)
      return handleHttpError(res, err);
    }
  };

  getSession = async (req: Request, res: Response) => {
    try {
      const { sessionId } = paramsWithSessionId.parse(req.params);
      const session = await this.chatService.getSession(sessionId, true);
      res.json(session);
    } catch (err) {
      return handleHttpError(res, err);
    }
  };
}
