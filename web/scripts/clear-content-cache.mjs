// Next.js menyimpan jawaban Strapi antar-build. Tanpa ini, build ulang bisa memakai isi yang sudah lama.
import { rmSync } from "node:fs";

rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
