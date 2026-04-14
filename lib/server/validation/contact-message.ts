import "server-only";

import { z } from "zod";

import type { ContactMessageInput } from "@/lib/types";

function sanitizeString(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

const boundedString = (max: number) =>
  z.string().max(max).transform((value) => sanitizeString(value));

const requiredString = (max: number) =>
  boundedString(max).refine((value) => value.length > 0, "Field is required");

const emailString = requiredString(320).refine(
  (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  "Invalid email"
);

const contactMessagePayloadSchema = z
  .object({
    name: requiredString(180),
    email: emailString,
    subject: requiredString(300),
    message: requiredString(10000),
  })
  .strict();

export function parseContactMessagePayload(payload: unknown) {
  return contactMessagePayloadSchema.safeParse(payload);
}

export function toContactMessageInput(payload: unknown): ContactMessageInput | null {
  const parsed = parseContactMessagePayload(payload);

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}
