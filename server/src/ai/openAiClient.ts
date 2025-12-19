import OpenAI, { APIError } from "openai";
import { env } from "../env.js";
import { AiClient, AiRequest, AiResponse, AiMessage } from "./aiClient.js";
import {
  AiContextLengthError,
  AiError,
  AiInvalidCredentialsError,
  AiQuotaExceededError,
  AiRateLimitError,
  AiUnavailableError,
} from "./errors.js";

function toOpenAiMessages(messages: AiMessage[]): OpenAI.Chat.Completions.ChatCompletionMessageParam[] {
  return messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));
}

export class OpenAiClient implements AiClient {
  private client = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });

  constructor(private readonly model = env.OPENAI_MODEL ?? "gpt-3.5-turbo") {}

  async sendMessage(request: AiRequest): Promise<AiResponse> {
    if (!env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is missing");
    }

    const promptMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (request.seedPrompt) {
      promptMessages.push({
        role: "system",
        content: request.seedPrompt,
      });
    }

    promptMessages.push(...toOpenAiMessages(request.messages));

    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: promptMessages,
        temperature: 0.3,
        max_tokens: 300,
        user: request.sessionId,
      });

      const reply =
        completion.choices[0]?.message?.content ??
        "Sorry, I could not generate a reply right now.";

      return { reply };
    } catch (error) {
      console.log(error)
      throw this.mapError(error);
    }
  }

  private mapError(error: unknown): AiError {
    if (error instanceof APIError) {
      const type = (error as InstanceType<typeof APIError> & { error?: { type?: string } }).error?.type;
      if (type === "insufficient_quota") {
        return new AiQuotaExceededError();
      }
      if (type === "context_length_exceeded") {
        return new AiContextLengthError();
      }
      if (error.status === 401) {
        return new AiInvalidCredentialsError();
      }
      if (error.status === 429) {
        return new AiRateLimitError();
      }
      return new AiUnavailableError(
        `AI service error (${error.status ?? "unknown"}): ${error.message}`,
      );
    }

    if (error instanceof Error) {
      return new AiUnavailableError(error.message);
    }

    return new AiUnavailableError("Unexpected AI service error");
  }
}
