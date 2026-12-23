import "server-only";

const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const recent = new Map<string, number[]>();

/** Paling banyak 5 kiriman per 10 menit dari satu alamat IP. Cukup di memori karena web berjalan di satu server. */
export function isLimited(request: Request, form: string) {
  // Alamat terakhir ditambahkan oleh proxy kita sendiri, jadi tidak bisa dipalsukan pengirim.
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  const key = `${form}:${ip}`;
  const now = Date.now();
  if (recent.size > 5000) for (const [item, times] of recent) if (now - times.at(-1)! > WINDOW) recent.delete(item);
  const times = (recent.get(key) ?? []).filter((time) => now - time < WINDOW);
  if (times.length >= LIMIT) return true;
  recent.set(key, [...times, now]);
  return false;
}
