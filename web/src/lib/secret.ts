import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

const digest = (text: string) => createHash("sha256").update(text).digest();

/** Kunci yang belum diatur selalu ditolak. */
export const isSecret = (value: string | null, secret: string | undefined) =>
  Boolean(value && secret) && timingSafeEqual(digest(value!), digest(secret!));
