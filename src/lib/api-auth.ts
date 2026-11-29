import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export type ApiKeyCheck = "ok" | "unauthorized" | "misconfigured";

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function checkSchedulerApiKey(request: Request): ApiKeyCheck {
  const expected = process.env.SCHEDULER_API_KEY;
  if (!expected) return "misconfigured";

  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return "unauthorized";

  return timingSafeEqual(digest(match[1].trim()), digest(expected)) ? "ok" : "unauthorized";
}
