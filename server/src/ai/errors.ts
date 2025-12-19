export class AiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiError";
  }
}

export class AiQuotaExceededError extends AiError {
  constructor() {
    super("AI service quota exceeded. Please check your plan or retry later.");
    this.name = "AiQuotaExceededError";
  }
}

export class AiContextLengthError extends AiError {
  constructor() {
    super("Message too long for the AI model. Please shorten your request.");
    this.name = "AiContextLengthError";
  }
}

export class AiInvalidCredentialsError extends AiError {
  constructor() {
    super("Invalid AI credentials.");
    this.name = "AiInvalidCredentialsError";
  }
}

export class AiRateLimitError extends AiError {
  constructor() {
    super("AI service is rate limited. Please retry in a moment.");
    this.name = "AiRateLimitError";
  }
}

export class AiUnavailableError extends AiError {
  constructor(details?: string) {
    super(details || "AI service error.");
    this.name = "AiUnavailableError";
  }
}
