import type { NextRequest } from "next/server";

function trimOrUnknown(value: string | null) {
  const normalized = value?.trim();
  return normalized && normalized.length > 0 ? normalized : "unknown";
}

export function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  return trimOrUnknown(request.headers.get("x-real-ip"));
}

export function getUserAgent(request: NextRequest) {
  return trimOrUnknown(request.headers.get("user-agent"));
}
