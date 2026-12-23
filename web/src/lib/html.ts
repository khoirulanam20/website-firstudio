import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export type Heading = { id: string; text: string };

const decode = (text: string) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "bagian";

/** Memberi id pada judul bagian dan mengembalikan daftar isinya. */
export function withHeadings(html: string): { html: string; headings: Heading[] } {
  // Isi yang hanya memakai h3 dinaikkan satu tingkat supaya tidak meloncat dari h1.
  if (!html.includes("<h2>")) html = html.replace(/<(\/?)h3>/g, "<$1h2>");
  const headings: Heading[] = [];
  const seen = new Map<string, number>();
  const output = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = decode(inner);
    const base = slugify(text);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count ? `${base}-${count + 1}` : base;
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: output, headings };
}

/** Kira-kira 200 kata per menit. */
export const readingMinutes = (html: string) =>
  Math.max(1, Math.ceil(html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200));

/** Gambar dari media Strapi bisa tertulis tanpa nama domain. */
const uploadUrl = (src: string) =>
  src.startsWith("/uploads/") ? (process.env.STRAPI_PUBLIC_URL ?? process.env.STRAPI_URL ?? "").replace(/\/$/, "") + src : src;

/** Isi artikel dari CMS. Hanya tag yang punya gaya di globals.css yang lolos; skrip dan sejenisnya dibuang. */
export function renderMarkdown(markdown: string) {
  const html = sanitizeHtml(marked.parse(markdown, { async: false, gfm: true }), {
    allowedTags: [
      ...["p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "a", "br", "img", "blockquote", "code", "pre", "hr"],
      ...["table", "thead", "tbody", "tr", "th", "td"],
    ],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    // Judul halaman sudah h1.
    transformTags: {
      h1: "h2",
      b: "strong",
      i: "em",
      a: (tagName, { href = "" }) => {
        const attribs: sanitizeHtml.Attributes = { href };
        if (/^https?:/.test(href)) Object.assign(attribs, { target: "_blank", rel: "noopener" });
        return { tagName, attribs };
      },
      img: (tagName, { src = "", alt = "" }) => ({ tagName, attribs: { src: uploadUrl(src), alt } }),
    },
  });
  return html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>").trim();
}
