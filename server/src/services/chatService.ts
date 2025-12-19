import { ChatMessage, ChatSession, MessageSender } from "@prisma/client";
import { ChatSessionRepository } from "../repositories/chatSessionRepository.js";
import { ChatMessageRepository } from "../repositories/chatMessageRepository.js";
import { NotFoundError } from "../errors.js";
import {
  addMessageSchema,
  sessionIdSchema,
} from "../validation/chatSchemas.js";
import { AiClient, AiMessage } from "../ai/aiClient.js";
import { OpenAiClient } from "../ai/openAiClient.js";
import { env } from "../env.js";
import { CacheClient } from "../cache/cacheClient.js";
import { RedisCacheClient } from "../cache/redisCacheClient.js";

export class ChatService {
  private readonly sessions: ChatSessionRepository;
  private readonly messages: ChatMessageRepository;
  private readonly ai: AiClient;
  private readonly cache: CacheClient | null;
  private readonly sessionTtlSeconds = 120;

  constructor(opts?: {
    sessions?: ChatSessionRepository;
    messages?: ChatMessageRepository;
    ai?: AiClient;
    cache?: CacheClient | null;
  }) {
    this.sessions = opts?.sessions ?? new ChatSessionRepository();
    this.messages = opts?.messages ?? new ChatMessageRepository();
    this.ai = opts?.ai ?? new OpenAiClient();
    this.cache =
      opts?.cache !== undefined ? opts.cache : env.REDIS_URL ? new RedisCacheClient() : null;
  }

  async createSession() {
    return this.sessions.createSession();
  }

  async getSession(
    sessionId: string,
    includeMessages: true,
  ): Promise<ChatSession & { messages: ChatMessage[] }>;
  async getSession(
    sessionId: string,
    includeMessages?: false,
  ): Promise<ChatSession>;
  async getSession(sessionId: string, includeMessages = true) {
    const { sessionId: validId } = sessionIdSchema.parse({ sessionId });
    const cacheKey =
      includeMessages && this.cache ? this.sessionCacheKey(validId) : null;

    if (cacheKey && this.cache) {
      const cached = await this.cache.get(cacheKey);
      if (cached) {
        try {
          return JSON.parse(cached) as ChatSession & { messages: ChatMessage[] };
        } catch (err) {
          console.warn("[chat] failed to parse cached session", err);
        }
      }
    }

    const session = await this.sessions.getSessionById(validId, includeMessages);
    if (!session) {
      throw new NotFoundError("Session not found");
    }

    if (cacheKey && this.cache && includeMessages) {
      await this.cache.set(cacheKey, JSON.stringify(session), this.sessionTtlSeconds);
    }

    return session;
  }

  async addMessage(input: {
    sessionId: string;
    sender: MessageSender;
    text: string;
  }) {
    const parsed = addMessageSchema.parse(input);
    const session = await this.sessions.getSessionById(parsed.sessionId);
    if (!session) {
      throw new NotFoundError("Session not found");
    }
    const message = await this.messages.addMessage(parsed);
    await this.invalidateSessionCache(parsed.sessionId);
    return message;
  }

  async generateAiReply(sessionId: string) {
    const session = await this.getSession(sessionId, true);

    const aiMessages: AiMessage[] = session.messages.map((msg) => ({
      role: msg.sender === "user" ? "user" : "assistant",
      content: msg.text,
    }));

    const response = await this.ai.sendMessage({
      sessionId: session.id,
      seedPrompt:
        env.OPENAI_SEED_PROMPT ??
        "You are a helpful support agent for a small ecommerce store. Be concise and friendly.",
      messages: aiMessages,
    });

    await this.invalidateSessionCache(session.id);
    return response.reply;
  }

  private sessionCacheKey(sessionId: string) {
    return `chat:session:${sessionId}:withMessages`;
  }

  private async invalidateSessionCache(sessionId: string) {
    if (!this.cache) return;
    const cacheKey = this.sessionCacheKey(sessionId);
    await this.cache.delete(cacheKey);
  }
}
