import { Response } from "express";
import { ZodError } from "zod";
import { NotFoundError } from "../errors.js";
import {
  AiContextLengthError,
  AiError,
  AiInvalidCredentialsError,
  AiQuotaExceededError,
  AiRateLimitError,
  AiUnavailableError,
} from "../ai/errors.js";

export function handleHttpError(res: Response, err: unknown) {
  if (err instanceof ZodError) {
    return res
      .status(400)
      .json({ error: err.errors[0]?.message ?? "Invalid input" });
  }
  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: err.message });
  }
  if (err instanceof AiContextLengthError) {
    return res.status(400).json({ error: err.message });
  }
  if (err instanceof AiRateLimitError || err instanceof AiQuotaExceededError) {
    return res.status(429).json({ error: err.message });
  }
  if (err instanceof AiInvalidCredentialsError) {
    return res.status(500).json({ error: err.message });
  }
  if (err instanceof AiUnavailableError || err instanceof AiError) {
    return res.status(503).json({ error: err.message });
  }
  // eslint-disable-next-line no-console
  console.error("Unhandled error", err);
  return res.status(500).json({ error: "Unexpected error" });
}
