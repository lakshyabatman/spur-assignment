import { MessageSender } from "@prisma/client";
import { z } from "zod";

export const sessionIdSchema = z.object({
  sessionId: z.string().uuid(),
});

export const addMessageSchema = z.object({
  sessionId: z.string().uuid(),
  sender: z.nativeEnum(MessageSender),
  text: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message too long"),
});
