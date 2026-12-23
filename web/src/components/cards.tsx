import Image from "next/image";
import Link from "next/link";

const sizes = "(min-width: 1024px) 380px, (min-width: 768px) 45vw, 100vw";

export function ProjectCard({
  href,
  title,
  summary,
  cover,
  label,
  heading: Heading = "h3",
  wide = false,
}: {
  href: string;
  title: string;
  summary: string;
  cover: string;
  label: string;
  heading?: "h2" | "h3";
  /** Gambar di kiri dan teks di kanan, untuk kartu yang tampil sendirian. */
  wide?: boolean;
}) {
  return (
    <article className={`group relative flex flex-col gap-4 ${wide ? "md:flex-row md:items-center md:gap-8 lg:gap-16" : ""}`}>
      <div
        className={`relative aspect-video overflow-hidden border border-line-soft bg-surface ${wide ? "md:w-3/5 md:shrink-0" : ""}`}
      >
        <Image
          src={cover}
          alt=""
          fill
          sizes={wide ? "(min-width: 768px) 60vw, 100vw" : sizes}
          className="object-cover object-top transition-transform duration-400 ease-out group-hover:scale-103"
        />
        <span className="absolute top-0 left-0 bg-white px-3 py-1.5 text-[12px] leading-[15px] font-semibold text-navy">
          {label}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <Heading
          className={`${wide ? "t-h3" : "text-[17px] leading-normal font-semibold"} transition-colors group-hover:text-brand-dark`}
        >
          <Link href={href} className="after:absolute after:inset-0">
            {title}
          </Link>
        </Heading>
        <p className={`${wide ? "t-lead" : "t-small"} text-muted`}>{summary}</p>
      </div>
    </article>
  );
}

export function ArticleCard({
  href,
  title,
  image,
  label,
  author,
  heading: Heading = "h3",
  compact = false,
}: {
  href: string;
  title: string;
  image: string;
  label?: string;
  author?: string;
  heading?: "h2" | "h3";
  compact?: boolean;
}) {
  return (
    <article className="group relative flex flex-col gap-3.5">
      <div className="relative aspect-video overflow-hidden bg-surface">
        <Image
          src={image}
          alt=""
          fill
          sizes={compact ? sizes.replace("380px", "290px") : sizes}
          className="object-cover transition-transform duration-400 ease-out group-hover:scale-103"
        />
      </div>
      <div className="flex flex-col gap-2">
        {label && <p className="text-[13px] leading-4 font-semibold text-brand">{label}</p>}
        <Heading
          className={`${compact ? "text-[16px]" : "text-[17px]"} leading-normal font-semibold transition-colors group-hover:text-brand-dark`}
        >
          <Link href={href} className="after:absolute after:inset-0">
            {title}
          </Link>
        </Heading>
        {author && <p className="text-[13px] leading-4 text-muted">{author}</p>}
      </div>
    </article>
  );
}
