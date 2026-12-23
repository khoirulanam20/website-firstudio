import { isLimited } from "@/lib/rate-limit";
import { createEntry } from "@/lib/strapi";
import { isHuman } from "@/lib/turnstile";
import { labels } from "@/lib/ui";
import { invalidContactFields, limits, needKeys, type ContactInput } from "@/lib/validation";

const needLabels: Record<string, string> = labels.id.contact.needOptions;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });

  const text = (key: keyof typeof limits) =>
    typeof body[key] === "string" ? body[key].trim().slice(0, limits[key]) : "";

  // Kolom jebakan: manusia tidak melihatnya, jadi isinya berarti bot.
  if (body.website) return Response.json({ ok: true });

  const input: ContactInput = {
    name: text("name"),
    company: text("company"),
    email: text("email"),
    phone: text("phone"),
    needs: Array.isArray(body.needs) ? needKeys.filter((key) => body.needs.includes(key)) : [],
    message: text("message"),
  };
  const fields = invalidContactFields(input);
  if (fields.length) return Response.json({ ok: false, fields }, { status: 422 });

  if (isLimited(request, "contact")) return Response.json({ ok: false }, { status: 429 });
  if (!(await isHuman(body["cf-turnstile-response"], "contact"))) return Response.json({ ok: false }, { status: 403 });

  const sent = await createEntry("contact-messages", {
    ...input,
    needs: input.needs.map((key) => needLabels[key]).join(", "),
    submittedLocale: body.locale === "en" ? "en" : "id",
  });
  return Response.json({ ok: sent === "ok" }, { status: sent === "ok" ? 200 : 503 });
}
