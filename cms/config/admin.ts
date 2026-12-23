import type { Core } from '@strapi/strapi';

/** Isi yang punya halaman di web, jadi bisa dipratinjau. */
const previewable = [
  'article',
  'project',
  'solution',
  'service-item',
  'product',
  'client',
  'home-page',
  'solutions-page',
  'cases-page',
  'about-page',
  'blog-page',
  'contact-page',
  'privacy-page',
  'terms-page',
  'general-text',
  'setting',
].map((name) => `api::${name}.${name}`);

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET')!,
  },
  apiToken: {
    salt: env('API_TOKEN_SALT')!,
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT')!,
    },
  },
  secrets: {
    encryptionKey: env('ENCRYPTION_KEY')!,
  },
  flags: {
    nps: false,
    promoteEE: false,
    docLinks: false,
  },
  preview: {
    enabled: Boolean(env('WEB_URL') && env('PREVIEW_SECRET')),
    config: {
      allowedOrigins: [env('WEB_URL', '')],
      async handler(uid, { documentId, locale, status }) {
        if (!previewable.includes(uid)) return undefined;
        const query = new URLSearchParams({
          secret: env('PREVIEW_SECRET', ''),
          type: uid.split('.')[1],
          id: documentId ?? '',
          locale: locale ?? 'id',
          status: status ?? 'draft',
        });
        return `${env('WEB_URL', '')}/api/preview?${query}`;
      },
    },
  },
});

export default config;
