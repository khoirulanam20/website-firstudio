import type { Core, UID } from '@strapi/strapi';

/** Halaman dan koleksi yang boleh dibaca web. Pesan masuk dan pelanggan sengaja tidak ada di sini. */
export const singles = [
  'setting',
  'home-page',
  'solutions-page',
  'cases-page',
  'about-page',
  'blog-page',
  'contact-page',
  'privacy-page',
  'terms-page',
  'general-text',
];
export const collections = [
  'article',
  'author',
  'project',
  'solution',
  'service-item',
  'product',
  'client',
  'redirect',
];
export const uid = (name: string) => `api::${name}.${name}` as UID.ContentType;

/** Situs memakai dua bahasa. Bahasa awal diatur lewat STRAPI_PLUGIN_I18N_INIT_LOCALE_CODE=id. */
export async function ensureLocales(strapi: Core.Strapi) {
  const service = strapi.plugin('i18n').service('locales');
  if (!(await service.findByCode('id'))) await service.create({ code: 'id', name: 'Indonesia (id)' });
  if (!(await service.findByCode('en'))) await service.create({ code: 'en', name: 'Inggris (en)' });
  await service.setDefaultLocale({ code: 'id' });
}

/**
 * Token yang dipakai web berasal dari env, jadi CMS dan web tidak perlu dicocokkan lewat panel.
 * Token yang nilainya atau izinnya berubah dibuat ulang saat Strapi menyala.
 */
export async function ensureTokens(strapi: Core.Strapi) {
  const read = [...singles, ...collections].map((name) => `${uid(name)}.find`);
  const form = ['contact-message', 'subscriber'].map((name) => `${uid(name)}.create`);
  await ensureToken(strapi, 'Web: baca konten', process.env.WEB_READ_TOKEN, read);
  await ensureToken(strapi, 'Web: kirim formulir', process.env.WEB_FORM_TOKEN, form);
}

async function ensureToken(strapi: Core.Strapi, name: string, value: string | undefined, permissions: string[]) {
  if (!value) return strapi.log.warn(`Token "${name}" belum diatur di env. Web tidak bisa memakainya.`);
  if (value.length < 32) throw new Error(`Token "${name}" terlalu pendek. Pakai minimal 32 karakter acak.`);
  const tokens = strapi.db.query('admin::api-token');
  const accessKey = strapi.service('admin::api-token').hash(value);
  const current = await tokens.findOne({ where: { name }, populate: ['permissions'] });
  const held = (current?.permissions ?? []).map((item: { action: string }) => item.action);
  if (current?.accessKey === accessKey && held.sort().join() === [...permissions].sort().join()) return;

  if (current) {
    await strapi.db.query('admin::api-token-permission').deleteMany({ where: { token: current.id } });
    await tokens.delete({ where: { id: current.id } });
  }
  const token = await tokens.create({
    data: { name, description: 'Dibuat otomatis dari env.', kind: 'content-api', type: 'custom', accessKey, lifespan: null },
  });
  for (const action of permissions) {
    await strapi.db.query('admin::api-token-permission').create({ data: { action, token: token.id } });
  }
}

type Action = 'create' | 'read' | 'update' | 'delete' | 'publish';

/** Izin awal Editor dan Penulis. Hanya sekali, supaya perubahan admin di panel tidak tertimpa. */
export async function ensureRoles(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'core', name: 'firstudio', key: 'roles' });
  if (await store.get({})) return;

  const contentTypes = strapi.service('admin::content-type');
  const allow = (names: string[], actions: Action[], conditions: string[] = []) =>
    names.flatMap((name) =>
      actions.map((action) => {
        const subject = uid(name);
        const localized = Boolean(
          (strapi.contentTypes[subject].pluginOptions?.i18n as { localized?: boolean } | undefined)?.localized
        );
        return {
          action: `plugin::content-manager.explorer.${action}`,
          subject,
          conditions,
          properties: {
            ...(['create', 'read', 'update'].includes(action)
              ? { fields: contentTypes.getNestedFields(strapi.contentTypes[subject], { components: strapi.components }) }
              : {}),
            ...(localized ? { locales: ['id', 'en'] } : {}),
          },
        };
      })
    );
  const media = (own: string[]) => [
    { action: 'plugin::upload.read', conditions: [] },
    { action: 'plugin::upload.assets.create', conditions: [] },
    { action: 'plugin::upload.assets.update', conditions: own },
  ];
  const own = ['admin::is-creator'];
  const pages = singles.filter((name) => name !== 'setting');

  await setRole(strapi, 'strapi-editor', 'Editor', 'Mengubah dan menerbitkan semua isi web, dan membaca pesan masuk.', [
    ...allow(collections, ['create', 'read', 'update', 'delete', 'publish']),
    ...allow(pages, ['create', 'read', 'update', 'publish']),
    ...allow(['contact-message'], ['read', 'update']),
    ...allow(['subscriber'], ['read']),
    ...media([]),
  ]);
  await setRole(strapi, 'strapi-author', 'Penulis', 'Menulis dan mengubah artikelnya sendiri. Editor yang menerbitkan.', [
    ...allow(['article'], ['create']),
    ...allow(['article'], ['read', 'update'], own),
    ...allow(['author', 'solution', 'service-item'], ['read']),
    ...media(own),
  ]);
  await store.set({ value: 1 });
}

async function setRole(strapi: Core.Strapi, code: string, name: string, description: string, permissions: unknown[]) {
  const roles = strapi.service('admin::role');
  const role = await roles.findOne({ code });
  if (!role) return strapi.log.warn(`Peran ${name} (${code}) tidak ditemukan, izinnya tidak diatur.`);
  await roles.update({ id: role.id }, { name, description });
  await roles.assignPermissions(role.id, permissions);
}
