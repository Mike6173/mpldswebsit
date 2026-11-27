import Link from "next/link";
import { cn } from "@/lib/utils";
import { Reveal, WorkCardInner } from "@/components/motion";
import { PHONE, PHONE_HREF, SITE_URL, type Project } from "@/lib/site";

export function PhoneIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export function Wrap({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 md:px-8", className)}>{children}</div>;
}

export function H2({ children, className = "", light = false }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return <h2 className={cn("text-[clamp(2.2rem,5vw,4rem)] text-balance", light ? "text-white" : "text-ink", className)}>{children}</h2>;
}

/** Black pill (quote) and outline pill (call). */
export function Buttons({ dark = false, center = false, className = "" }: { dark?: boolean; center?: boolean; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row", center && "sm:justify-center", className)}>
      <Link
        href="/contact"
        className={cn(
          "inline-flex items-center justify-center rounded-full px-7 py-4 text-[16px] font-medium transition-transform duration-300 hover:-translate-y-0.5",
          dark ? "bg-white text-ink" : "bg-ink text-white",
        )}
      >
        Get a free quote
      </Link>
      <a
        href={PHONE_HREF}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border px-7 py-4 text-[16px] font-medium transition-colors duration-300",
          dark ? "border-white/30 text-white hover:bg-white hover:text-ink" : "border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-white",
        )}
      >
        <PhoneIcon /> Call {PHONE}
      </a>
    </div>
  );
}

/** Centered page header used on inner pages (no photo banners). */
export function PageHead({ title, intro, children, small }: { title: React.ReactNode; intro?: React.ReactNode; children?: React.ReactNode; small?: string }) {
  return (
    <section className="pt-14 pb-14 md:pt-24 md:pb-20">
      <Wrap className="text-center">
        {small && <p className="text-[15px] text-ink-3">{small}</p>}
        <Reveal y={20}>
          <h1 className="mx-auto mt-3 max-w-5xl text-[clamp(2.6rem,7.5vw,6rem)] text-balance">{title}</h1>
        </Reveal>
        {intro && (
          <Reveal delay={0.1} y={20}>
            <div className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-2 md:text-xl">{intro}</div>
          </Reveal>
        )}
        {children && <Reveal delay={0.2} y={20}><div className="mt-9">{children}</div></Reveal>}
      </Wrap>
    </section>
  );
}

/** Term on the left, detail on the right, thin rules. */
export function SpecList({ rows, cols = "md:grid-cols-[280px_1fr]", className = "" }: { rows: { term: string; detail: React.ReactNode }[]; cols?: string; className?: string }) {
  return (
    <Reveal y={20}>
      <dl className={cn("border-t border-ink/15", className)}>
        {rows.map((r) => (
          <div key={r.term} className={cn("grid gap-1 border-b border-ink/15 py-6 md:gap-8", cols)}>
            <dt className="text-xl font-semibold tracking-tight">{r.term}</dt>
            <dd className="text-[17px] leading-relaxed text-ink-2">{r.detail}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

export function WorkCard({ project }: { project: Project }) {
  return <WorkCardInner project={project} />;
}

/** Dark rounded closing block on every page. */
export function ClosingCTA({ title = "Got something in mind?", text }: { title?: string; text?: string }) {
  return (
    <section className="px-3 pb-3 md:px-5 md:pb-5">
      <div className="rounded-[32px] bg-night px-5 py-20 text-center text-white md:py-32">
        <Reveal>
          <h2 className="mx-auto max-w-4xl text-[clamp(2.4rem,6.5vw,5.5rem)] text-balance">{title}</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/70">
            {text ?? "Call me or fill out the form and tell me what you need. I'll give you a straight answer and a price."}
          </p>
          <Buttons dark center className="mt-10" />
        </Reveal>
      </div>
    </section>
  );
}

/** Open questions and answers in two columns. */
export function FaqList({ items, title = "Questions people ask" }: { items: { question: string; answer: string }[]; title?: string }) {
  return (
    <section className="py-20 md:py-28">
      <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <Reveal><H2>{title}</H2></Reveal>
        <Reveal delay={0.1} y={20}>
          <dl className="border-t border-ink/15">
            {items.map((f) => (
              <div key={f.question} className="border-b border-ink/15 py-6">
                <dt className="text-xl font-semibold tracking-tight">{f.question}</dt>
                <dd className="mt-2 text-[17px] leading-relaxed text-ink-2">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Wrap>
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
      <nav aria-label="Breadcrumb" className="pt-6">
        <ol className="mx-auto flex max-w-7xl flex-wrap justify-center gap-2 px-5 text-[13px] text-ink-3 md:px-8">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          {items.map((it) => (
            <li key={it.name} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {it.href ? <Link href={it.href} className="hover:text-ink">{it.name}</Link> : <span className="text-ink-2">{it.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink">
      {children}
    </Link>
  );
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
