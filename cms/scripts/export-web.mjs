/**
 * Menyiapkan isi awal CMS dari berkas JSON dan gambar di folder web, ke folder `seed`.
 * Dipakai sekali saat pindah ke Strapi: node scripts/export-web.mjs
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

const root = resolve(import.meta.dirname, '..');
const web = resolve(root, '../web');
const out = join(root, 'seed');
const read = (path) => JSON.parse(readFileSync(join(web, 'src/content', path), 'utf8'));
const locales = ['id', 'en'];
const both = (make) => Object.fromEntries(locales.map((locale) => [locale, make(locale)]));

const ui = both((locale) => read(`${locale}/ui.json`));
const data = Object.fromEntries(
  ['solutions', 'products', 'projects', 'legal'].map((name) => [name, both((locale) => read(`${locale}/${name}.json`))])
);
const articles = read('articles.json');
// Nilai awal Pengaturan. Setelah pindah, semuanya diubah lewat CMS.
const clients = [
  ['Universitas Dian Nuswantoro', 'udinus', 80],
  ['RSUD Kabupaten Temanggung', 'rsud-temanggung', 80],
  ['GIA Print', 'gia-print', 80],
  ['Saga Seragam', 'saga', 94],
  ['Sazime', 'sazime', 70],
  ['LADIMAS', 'ladimas', 48],
];

const images = new Map();
/** Gambar dan relasi ditulis sebagai penanda, lalu diganti oleh seed.ts. */
const image = (path, alt) => {
  if (!images.has(path)) images.set(path, alt);
  return { $image: path };
};
const ref = (type, key) => ({ $ref: `${type}:${key}` });
const refs = (type, keys = []) => keys.map((key) => ref(type, key));

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*' });
turndown.use(tables);

const entries = [];
const add = (type, key, make) => entries.push({ type, key, locales: both(make) });
const addPlain = (type, key, value) => entries.push({ type, key, locales: { id: value } });

for (const name of new Set(articles.map((item) => item.author))) addPlain('author', name, { name });
clients.forEach(([name, file, width], index) =>
  addPlain('client', name, { name, width, order: (index + 1) * 10, logo: image(`/images/clients/${file}.png`, name) })
);

const list = (type, items, make) =>
  items.id.forEach((base, index) =>
    add(type, base.slug, (locale) => {
      const item = items[locale].find((entry) => entry.slug === base.slug);
      return { ...make(item, base), slug: base.slug, order: (index + 1) * 10 };
    })
  );

list('project', data.projects, (item, base) => {
  const { cover, gallery, tech, ...rest } = item;
  return {
    ...rest,
    cover: image(base.cover, base.title),
    gallery: gallery?.map((photo) => ({ image: image(photo.src, photo.alt), alt: photo.alt })),
    tech: tech?.join('\n'),
  };
});
list('product', data.products, (item, base) => ({ ...item, image: image(base.image, base.title) }));

// Artikel lama dibuat lebih dulu, supaya urutannya benar untuk tanggal yang sama.
const later = [];
for (const item of [...articles].reverse()) {
  add('article', item.slug, (locale) => ({
    slug: item.slug,
    title: item.title[locale],
    category: item.category,
    author: ref('author', item.author),
    date: item.date,
    updated: item.updated,
    featured: Boolean(item.featured),
    image: image(item.image, item.imageAlt.id),
    imageAlt: item.imageAlt[locale],
    excerpt: item.excerpt[locale],
    body: item.body[locale] && turndown.turndown(item.body[locale]),
    metaTitle: locale === 'id' ? item.metaTitle : undefined,
    metaText: locale === 'id' ? item.metaText : undefined,
  }));
  if (!item.solution) continue;
  const [slug, child] = item.solution.split('/');
  // Layanan baru ada setelah artikel, jadi relasinya disambungkan di akhir.
  later.push({
    type: 'article',
    key: item.slug,
    data: { solution: ref('solution', slug), ...(child ? { serviceItem: ref('service-item', child) } : {}) },
  });
}

const relations = (page) => ({ related: refs('project', page.related), articles: refs('article', page.articles) });
list('solution', data.solutions, ({ items, ...item }) => ({ ...item, ...relations(item) }));
for (const parent of data.solutions.id) {
  list('service-item', both((locale) => data.solutions[locale].find(({ slug }) => slug === parent.slug).items), (item) => {
    const { page, ...rest } = item;
    return { ...rest, parent: ref('solution', parent.slug), hasPage: Boolean(page), ...(page && { ...page, ...relations(page) }) };
  });
}

const single = (type, make) => add(type, type, make);
const page = (type, key, make) => single(type, (locale) => ({ ...make(ui[locale][key], ui[locale]), seo: ui[locale].seo[key] }));
const pick = (source, ...keys) => Object.fromEntries(keys.map((key) => [key, source[key]]));

single('setting', (locale) => ({
  legalName: 'CV Protika Komputindo',
  phone: '085117494221',
  whatsapp: '6285117494221',
  email: 'admin@firstudio.id',
  hours: ui[locale].site.hours,
  address: ui[locale].site.address,
  openingHours: 'Mo-Fr 09:00-18:00',
  streetAddress: 'Jl. Taman Lembayung No. 37, Sendangguwo, Kec. Tembalang',
  city: 'Semarang',
  region: 'Jawa Tengah',
  postalCode: '50273',
  mapQuery: 'Jl. Taman Lembayung No. 37, Sendangguwo, Tembalang, Semarang 50273',
}));
page('home-page', 'home', (text) => text);
page('solutions-page', 'solutions', (text, all) => ({ ...text, detail: all.solution }));
page('cases-page', 'cases', (text) => pick(text, 'title', 'text'));
page('about-page', 'about', (text) => ({
  ...text,
  story: text.story.join('\n\n'),
  photo: image('/images/karya.png', ui.id.about.storyImage),
}));
page('blog-page', 'blog', (text) => pick(text, 'title', 'text', 'authorRole', 'askTitle', 'askText'));
page('contact-page', 'contact', (text) => pick(text, 'title', 'text', 'formTitle', 'formText', 'okTitle', 'okText'));
for (const [type, key] of [['privacy-page', 'privacy'], ['terms-page', 'terms']]) {
  single(type, (locale) => {
    const doc = data.legal[locale][key];
    const sections = doc.sections.map(({ title, body }) => {
      const texts = body.filter((block) => typeof block === 'string');
      const lists = body.filter((block) => typeof block !== 'string');
      if (texts.length > 1 || lists.length > 1 || (texts.length && typeof body[0] !== 'string')) {
        throw new Error(`Susunan "${title}" tidak didukung CMS.`);
      }
      return { title, text: texts[0], points: lists[0] };
    });
    return { ...doc, sections };
  });
}
single('general-text', (locale) => {
  const { cta, products, footer } = ui[locale];
  return {
    ctaTitle: cta.title,
    productsTitle: products.title,
    productsText: products.text,
    footerStay: footer.stay,
    footerStayText: footer.stayText,
  };
});

rmSync(out, { recursive: true, force: true });
for (const path of images.keys()) {
  const target = join(out, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(web, 'public', path), target);
}
writeFileSync(
  join(out, 'data.json'),
  `${JSON.stringify({ images: Object.fromEntries(images), entries, later }, null, 1)}\n`
);
console.log(`${entries.length} entri dan ${images.size} gambar disiapkan di ${out}`);
