/**
 * Mengisi CMS yang masih kosong dari folder `seed`. Jalankan setelah build: npm run seed
 * Berhenti kalau sudah ada artikel atau proyek, supaya isi buatan tim tidak tertimpa.
 */
import { readFileSync, statSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { createStrapi } from '@strapi/strapi';
import { uid } from '../src/setup/access';

type Json = Record<string, unknown>;
type Entry = { type: string; key: string; locales: { id: Json; en?: Json } };
type Seed = {
  images: Record<string, string>;
  entries: Entry[];
  later: { type: string; key: string; data: Json }[];
};

const folder = resolve(process.cwd(), 'seed');
const mime: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};
const expected = { article: 25, project: 24, solution: 4, 'service-item': 15, product: 2, client: 6 };

async function main() {
  // Web belum perlu diberi tahu untuk tiap entri. Web di-build setelah ini.
  process.env.REVALIDATE_SECRET = '';
  const seed: Seed = JSON.parse(readFileSync(join(folder, 'data.json'), 'utf8'));
  const strapi = await createStrapi({ appDir: process.cwd(), distDir: resolve(process.cwd(), 'dist') }).load();
  try {
    for (const name of ['article', 'project', 'solution', 'setting']) {
      if (await strapi.db.query(uid(name)).count()) {
        throw new Error(`CMS sudah berisi (${name}). Tidak ada yang diubah.`);
      }
    }

    const files = new Map<string, number>();
    for (const [path, alternativeText] of Object.entries(seed.images)) {
      const filepath = join(folder, path);
      const name = basename(path);
      const [file] = await strapi
        .plugin('upload')
        .service('upload')
        .upload({
          data: { fileInfo: { name, alternativeText } },
          files: { filepath, originalFilename: name, mimetype: mime[extname(name)], size: statSync(filepath).size },
        });
      files.set(path, file.id);
    }

    const documents = new Map<string, string>();
    const find = (map: Map<string, unknown>, key: string) => {
      if (!map.has(key)) throw new Error(`"${key}" tidak ditemukan. Cek urutan di folder seed.`);
      return map.get(key);
    };
    /** Mengganti penanda gambar dan relasi dengan id di Strapi. */
    const resolveMarks = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(resolveMarks);
      if (!value || typeof value !== 'object') return value;
      const mark = value as { $image?: string; $ref?: string };
      if (mark.$image) return find(files, mark.$image);
      if (mark.$ref) return find(documents, mark.$ref);
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolveMarks(item)]));
    };

    for (const { type, key, locales } of seed.entries) {
      const service = strapi.documents(uid(type));
      const data = resolveMarks(locales.id) as never;
      const { documentId } = await service.create({ data, ...(locales.en ? { locale: 'id' } : {}) });
      documents.set(`${type}:${key}`, documentId);
      if (locales.en) await service.update({ documentId, locale: 'en', data: resolveMarks(locales.en) as never });
      await service.publish({ documentId, ...(locales.en ? { locale: '*' } : {}) });
    }
    for (const { type, key, data } of seed.later) {
      const service = strapi.documents(uid(type));
      const documentId = find(documents, `${type}:${key}`) as string;
      for (const locale of ['id', 'en']) {
        await service.update({ documentId, locale, data: resolveMarks(data) as never });
      }
      await service.publish({ documentId, locale: '*' });
    }

    for (const [type, count] of Object.entries(expected)) {
      const total = await strapi.documents(uid(type)).count({ status: 'published' });
      if (total !== count) throw new Error(`Jumlah ${type} yang terbit ${total}, seharusnya ${count}.`);
    }
    console.log(`Selesai: ${seed.entries.length} entri dan ${files.size} gambar masuk ke CMS.`);
  } finally {
    await strapi.destroy();
  }
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
