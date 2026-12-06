import type { ApiErrorBody } from "../types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: ApiErrorBody,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getErrorMessage(error: unknown) {
  if (!(error instanceof Error)) return "Something went wrong. Please try again.";

  const knownMessages: Record<string, string> = {
    invalid_request: "Check the information you entered and try again.",
    email_already_exists: "An account with this email address already exists.",
    invalid_credentials: "The email address or password is incorrect.",
    invalid_or_expired_token: "This password reset link is invalid or has expired.",
    unauthorized: "Your session has expired. Please sign in again.",
    forbidden: "This request is not allowed from this site.",
    internal_server_error: "We couldn’t complete that request. Please try again later.",
  };

  return knownMessages[error.message] ?? error.message;
}
