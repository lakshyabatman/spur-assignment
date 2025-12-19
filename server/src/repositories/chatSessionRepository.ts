import { ChatSession, Prisma } from "@prisma/client";
import { prisma } from "../db/client.js";

export class ChatSessionRepository {
  async createSession(): Promise<ChatSession> {
    return prisma.chatSession.create({
      data: {},
    });
  }

  async getSessionById(
    id: string,
    includeMessages = false,
  ): Promise<ChatSession | null> {
    return prisma.chatSession.findUnique({
      where: { id },
      include: includeMessages
        ? { messages: { orderBy: { createdAt: "asc" } } }
        : undefined,
    });
  }

  async deleteSession(id: string): Promise<void> {
    await prisma.$transaction([
      prisma.chatMessage.deleteMany({ where: { sessionId: id } }),
      prisma.chatSession.delete({ where: { id } }),
    ]);
  }

  async touchSession(id: string): Promise<void> {
    await prisma.chatSession.update({
      where: { id },
      data: { updatedAt: new Date() },
    });
  }
}
