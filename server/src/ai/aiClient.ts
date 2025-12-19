export type AiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AiRequest = {
  sessionId: string;
  messages: AiMessage[];
  seedPrompt?: string;
};

export type AiResponse = {
  reply: string;
};

export interface AiClient {
  sendMessage(request: AiRequest): Promise<AiResponse>;
}
