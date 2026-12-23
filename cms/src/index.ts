import { defineApp } from '@strapi/strapi';
import { ensureLocales, ensureRoles, ensureTokens } from './setup/access';
import { ensureWebhook } from './setup/webhook';

export default defineApp({
  async bootstrap({ strapi }) {
    await ensureLocales(strapi);
    await ensureRoles(strapi);
    await ensureTokens(strapi);
    await ensureWebhook(strapi);
  },
});
