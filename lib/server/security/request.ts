import type { NextRequest } from "next/server";

function trimOrUnknown(value: string | null) {
  const normalized = value?.trim();
  return normalized && normalized.length > 0 ? normalized : "unknown";
}

function isValidIp(value: string): boolean {
  return (
    /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(value) ||
    /^[0-9a-fA-F:]{2,45}$/.test(value)
  );
}

export function getClientIp(request: NextRequest) {
  const directIp = (request as unknown as { ip?: string }).ip;
  if (directIp && isValidIp(directIp)) {
    return directIp;
  }

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp && isValidIp(cfIp)) {
    return cfIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && isValidIp(realIp)) {
    return realIp;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first && isValidIp(first)) {
      return first;
    }
  }

  return "unknown";
}

export function getUserAgent(request: NextRequest) {
  return trimOrUnknown(request.headers.get("user-agent"));
}
