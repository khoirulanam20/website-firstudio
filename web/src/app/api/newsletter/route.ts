import { isLimited } from "@/lib/rate-limit";
import { createEntry } from "@/lib/strapi";
import { isHuman } from "@/lib/turnstile";
import { isEmail } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });
  if (body.website) return Response.json({ ok: true });

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!isEmail(email)) return Response.json({ ok: false, fields: ["email"] }, { status: 422 });

  if (isLimited(request, "newsletter")) return Response.json({ ok: false }, { status: 429 });
  if (!(await isHuman(body["cf-turnstile-response"], "newsletter"))) return Response.json({ ok: false }, { status: 403 });

  const sent = await createEntry("subscribers", {
    email,
    submittedLocale: body.locale === "en" ? "en" : "id",
  });
  // Email yang sudah terdaftar tetap dianggap berhasil, tanpa memberi tahu siapa saja yang terdaftar.
  const ok = sent !== "failed";
  return Response.json({ ok }, { status: ok ? 200 : 503 });
}
