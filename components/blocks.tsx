import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { PHONE, PHONE_HREF, SITE_URL, TOWN, STATE, type Project } from "@/lib/site";

export function PhoneIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export function Wrap({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("max-w-7xl mx-auto", className)}>{children}</div>;
}

export function H2({ children, light = false, id }: { children: React.ReactNode; light?: boolean; id?: string }) {
  return (
    <h2 id={id} className={`text-3xl sm:text-4xl font-extrabold leading-tight text-balance ${light ? "text-white" : "text-navy"}`}>
      {children}
    </h2>
  );
}

/** Spec-sheet list: term on the left, detail on the right, hairline rules. */
export function SpecList({ rows, cols = "sm:grid-cols-[240px_1fr]" }: { rows: { term: string; detail: React.ReactNode }[]; cols?: string }) {
  return (
    <dl className="mt-6 border-t-2 border-navy">
      {rows.map((r) => (
        <div key={r.term} className={`grid ${cols} gap-1 sm:gap-6 py-4 border-b border-gray-300`}>
          <dt className="font-heading font-bold text-navy">{r.term}</dt>
          <dd className="text-gray-700 leading-relaxed">{r.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CallButtons({ dark = true, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-7 py-4 text-lg sm:min-w-[16rem]">
        <PhoneIcon /> Call {PHONE}
      </a>
      <Link
        href="/contact"
        className={`inline-flex items-center justify-center border-2 font-bold px-7 py-4 text-lg sm:min-w-[16rem] ${dark ? "border-white text-white hover:bg-white hover:text-navy" : "border-navy text-navy hover:bg-navy hover:text-white"}`}
      >
        Get a free quote
      </Link>
    </div>
  );
}

/** One hairline row of plain facts under every hero. No ratings until there are real reviews. */
export function TrustStrip({ lead }: { lead?: string }) {
  return (
    <div className="bg-navy-deep text-white">
      <p className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/85">
        {lead && <span className="text-white font-semibold">{lead}</span>}
        <span>Based in {TOWN}, {STATE}</span>
        <span>WordPress, Shopify, Squarespace, Wix or custom</span>
        <span>SEO set up on every site</span>
        <span>You talk to Mike, not a call center</span>
      </p>
    </div>
  );
}

/**
 * Full-width hero. Desktop: real screenshots of sites Mike built fill the background behind a navy fade.
 * Phones: the screenshots sit under the text.
 */
export function Hero({
  title, subtitle, images, imageAlt = "", lead, children,
}: { title: React.ReactNode; subtitle?: React.ReactNode; images: string[]; imageAlt?: string; lead?: string; children?: React.ReactNode }) {
  const montage = images.length > 1;
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%]">
          {montage ? (
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-3 gap-1 bg-navy-deep">
              {images.slice(0, 6).map((src) => (
                <div key={src} className="relative overflow-hidden">
                  <Image src={src} alt="" fill priority sizes="32vw" className="object-cover object-top" />
                </div>
              ))}
            </div>
          ) : (
            <Image src={images[0]} alt={imageAlt} fill priority sizes="62vw" className="object-cover object-top" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-navy/5" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-10 sm:pt-16 sm:pb-14 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="text-[2.2rem] sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight mb-5 text-balance">{title}</h1>
            {subtitle && <p className="text-lg sm:text-xl text-white/85 leading-relaxed mb-9 max-w-xl">{subtitle}</p>}
            {children ?? <CallButtons />}
          </div>
        </div>
        <div className={`lg:hidden relative grid ${montage ? "grid-cols-2 gap-1" : ""} bg-navy-deep`}>
          {images.slice(0, montage ? 2 : 1).map((src) => (
            <div key={src} className="relative aspect-[16/10]">
              <Image src={src} alt="" fill sizes={montage ? "50vw" : "100vw"} className="object-cover object-top" />
            </div>
          ))}
        </div>
      </section>
      <TrustStrip lead={lead} />
    </>
  );
}

/** Simple page top for pages that don't need a photo hero. */
export function PageTop({ title, intro, children }: { title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="bg-navy text-white px-4">
      <Wrap className="pt-12 pb-12 sm:pt-16 sm:pb-16">
        <h1 className="text-[2.2rem] sm:text-5xl font-extrabold leading-[1.05] tracking-tight text-balance max-w-3xl">{title}</h1>
        {intro && <div className="mt-5 text-lg sm:text-xl text-white/85 leading-relaxed max-w-2xl">{intro}</div>}
        {children && <div className="mt-8">{children}</div>}
      </Wrap>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", href: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.href ? { item: `${SITE_URL}${it.href === "/" ? "" : it.href}` } : {}),
    })),
  };
  return (
    <>
      <JsonLd data={schema} />
      <nav className="bg-paper border-b border-gray-200 py-2 px-4" aria-label="Breadcrumb">
        <ol className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 text-xs text-gray-600">
          <li><Link href="/" className="hover:text-accent-dark">Home</Link></li>
          {items.map((it) => (
            <li key={it.name} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {it.href ? <Link href={it.href} className="hover:text-accent-dark">{it.name}</Link> : <span className="text-gray-900 font-medium">{it.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/** A real site Mike built: big screenshot, name, type and a plain link. */
export function WorkShot({ project, priority = false }: { project: Project; priority?: boolean }) {
  const host = project.url.replace(/^https?:\/\/(www\.)?/, "");
  return (
    <figure>
      <a href={project.url} target="_blank" rel="noopener" className="group block border border-gray-300 overflow-hidden">
        <div className="relative aspect-[16/10] bg-paper">
          <Image
            src={project.image}
            alt={`${project.name} website homepage`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      </a>
      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 border-b border-gray-300 pb-3">
        <span className="font-heading text-lg font-bold text-navy">{project.name}</span>
        <span className="text-sm text-gray-600">{project.blurb}</span>
        <a href={project.url} target="_blank" rel="noopener" className="w-full text-sm font-semibold text-accent-dark hover:underline">{host}</a>
      </figcaption>
    </figure>
  );
}

export function ClosingCTA({ title = "Got something in mind?", text }: { title?: string; text?: string }) {
  return (
    <section className="py-16 px-4 bg-navy text-white">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-[1fr_auto] gap-8 items-center">
        <div>
          <H2 light>{title}</H2>
          <p className="text-white/85 text-lg mt-3 max-w-2xl">
            {text ?? "Call me or fill out the form and tell me what you need. I'll give you a straight answer and a price. No pressure."}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <a href={PHONE_HREF} className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-7 py-4 text-xl">
            <PhoneIcon className="w-6 h-6" /> {PHONE}
          </a>
          <Link href="/contact" className="inline-flex items-center justify-center border-2 border-white font-bold py-3 hover:bg-white hover:text-navy">
            Get a free quote
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FaqList({ items, title, bg = "bg-paper" }: { items: { question: string; answer: string }[]; title: string; bg?: string }) {
  return (
    <section className={`py-16 px-4 ${bg}`}>
      <div className="max-w-5xl mx-auto">
        <H2>{title}</H2>
        <dl className="mt-6 border-t-2 border-navy">
          {items.map((f) => (
            <div key={f.question} className="py-5 border-b border-gray-300">
              <dt className="font-heading font-bold text-navy text-lg">{f.question}</dt>
              <dd className="mt-2 text-gray-700 leading-relaxed">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  const list = Array.isArray(data) ? data : [data];
  return (
    <>
      {list.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, "\\u003c") }} />
      ))}
    </>
  );
}
