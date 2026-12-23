import type { Core } from '@strapi/strapi';
import { collections, singles, uid } from './access';

const name = 'Web Firstudio';

/**
 * Memberi tahu web setiap ada isi yang terbit, supaya halamannya dibuat ulang.
 * Hanya untuk isi web: data pesan masuk dan pelanggan tidak pernah dikirim.
 */
export async function ensureWebhook(strapi: Core.Strapi) {
  const base = process.env.WEB_INTERNAL_URL || process.env.WEB_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!base || !secret) {
    return strapi.log.warn('WEB_URL atau REVALIDATE_SECRET belum diatur. Web tidak diberi tahu saat ada isi yang terbit.');
  }
  const data = {
    name,
    url: `${base.replace(/\/$/, '')}/api/revalidate`,
    headers: { Authorization: `Bearer ${secret}` },
    events: ['media.update', 'media.delete'],
    contentTypeEvents: Object.fromEntries(
      [...singles, ...collections].map((item) => [uid(item), ['entry.publish', 'entry.unpublish', 'entry.delete']])
    ),
  };
  const store = strapi.get('webhookStore');
  const runner = strapi.get('webhookRunner');
  const current = (await store.findWebhooks()).find((item: { name: string }) => item.name === name);
  if (!current) return runner.add(await store.createWebhook(data));
  runner.update(await store.updateWebhook(current.id, { ...data, isEnabled: current.isEnabled }));
}
