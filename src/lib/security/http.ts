import { z } from "zod";
import { equal } from "./crypto";
import { securityConfig } from "./config";
import type { Session } from "./store";

export const sessionCookie = "__Host-revo-session";
export const transactionCookie = "__Host-revo-login";
export function cookie(request: Request, name: string) {
  const value = request.headers.get("cookie")?.split(";").map(item => item.trim()).find(item => item.startsWith(`${name}=`))?.slice(name.length + 1);
  return value && /^[\w-]{43}$/.test(value) ? value : undefined;
}
export const cookieValue = (name: string, value: string, age: number) => `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${Math.max(0, Math.floor(age))}`;
export class HttpError extends Error { constructor(public status: number, public code: string) { super(code); } }
export function protectMutation(request: Request, session: Session) {
  if (request.headers.get("origin") !== securityConfig().origin || !equal(request.headers.get("x-csrf-token") || "", session.csrf)) throw new HttpError(403, "REQUEST_REJECTED");
}
export async function jsonBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") throw new HttpError(415, "JSON_REQUIRED");
  if (Number(request.headers.get("content-length")) > 16_384) throw new HttpError(413, "BODY_TOO_LARGE");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "INVALID_INPUT");
  let size = 0; const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > 16_384) { await reader.cancel(); throw new HttpError(413, "BODY_TOO_LARGE"); }
      chunks.push(value);
    }
    return schema.parse(JSON.parse(Buffer.concat(chunks).toString("utf8")));
  } catch (error) { if (error instanceof HttpError) throw error; throw new HttpError(400, "INVALID_INPUT"); }
}
