import { ChatMessage, MessageSender } from "@prisma/client";
import { prisma } from "../db/client.js";

export class ChatMessageRepository {
  async addMessage(params: {
    sessionId: string;
    sender: MessageSender;
    text: string;
  }): Promise<ChatMessage> {
    const { sessionId, sender, text } = params;

    const [message] = await prisma.$transaction([
      prisma.chatMessage.create({
        data: {
          sessionId,
          sender,
          text,
        },
      }),
      prisma.chatSession.update({
        where: { id: sessionId },
        data: { updatedAt: new Date() },
      }),
    ]);

    return message;
  }
}
