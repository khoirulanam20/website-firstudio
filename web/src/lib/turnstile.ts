import "server-only";

type Result = { success?: boolean; action?: string; hostname?: string; "error-codes"?: string[] };

/**
 * Memastikan token dari widget Turnstile asli, untuk formulir ini, dan berasal dari web kita.
 * Token hanya berlaku sekali. Kalau ada yang belum diatur atau Cloudflare tidak menjawab, kiriman ditolak.
 */
export async function isHuman(token: unknown, action: "contact" | "newsletter") {
  const secret = process.env.TURNSTILE_SECRET;
  const hostnames = (process.env.TURNSTILE_HOSTNAMES ?? "").split(",").map((name) => name.trim()).filter(Boolean);
  if (!secret || !hostnames.length) {
    console.error("Turnstile: TURNSTILE_SECRET atau TURNSTILE_HOSTNAMES belum diisi, jadi formulir ditolak.");
    return false;
  }
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  try {
    // remoteip sengaja tidak dikirim: alamatnya bisa berbeda kalau ada proxy atau pengunjung memakai IPv4 dan IPv6.
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const result: Result = await response.json();
    if (result.success && result.action === action && hostnames.includes(result.hostname ?? "")) return true;
    console.warn(
      `Turnstile menolak formulir ${action}: ${result["error-codes"]?.join(", ") || `action ${result.action}, hostname ${result.hostname}`}`,
    );
  } catch (error) {
    console.error("Turnstile tidak bisa dihubungi:", error instanceof Error ? error.message : error);
  }
  return false;
}
