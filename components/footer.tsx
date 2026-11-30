import Link from "next/link";
import { Logo } from "@/components/logo";
import { ALL_SERVICE_PAGES } from "@/lib/services";
import { TOWNS, COUNTIES } from "@/lib/town-data";
import { INDUSTRIES } from "@/lib/industries";
import { BRAND, EMAIL, PHONE, PHONE_HREF, STATE, TOWN, ZIP } from "@/lib/site";

function Col({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="text-[15px] font-medium tracking-normal text-ink-3">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-[15px]">
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className="text-ink-2 transition-colors hover:text-ink">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="pb-24 pt-16 sm:pb-10">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label={`${BRAND} home`} className="inline-flex">
              <Logo className="text-[22px]" />
            </Link>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink-2">
              Websites, apps, social media and tech help for small businesses. Run by Mike Lopez out of {TOWN}, {STATE}.
            </p>
            <a href={PHONE_HREF} className="mt-6 block text-3xl font-semibold tracking-tight hover:text-accent">{PHONE}</a>
            <a href={`mailto:${EMAIL}`} className="mt-1 block text-[15px] text-ink-2 hover:text-ink">{EMAIL}</a>
          </div>
          <Col title="Services" links={[...ALL_SERVICE_PAGES.map((s) => ({ label: s.name, href: `/services/${s.slug}` })), { label: "All services", href: "/services" }]} />
          <Col title="Web design by industry" links={INDUSTRIES.map((i) => ({ label: i.trade, href: `/services/web-design/${i.slug}` }))} />
          <Col title="Locations" links={[...TOWNS.slice(0, 7).map((t) => ({ label: `${t.name}, NJ`, href: `/locations/${t.slug}` })), ...COUNTIES.map((c) => ({ label: c.name, href: `/locations/${c.slug}` })), { label: "All locations", href: "/locations" }]} />
          <Col title="More" links={[
            { label: "Work", href: "/portfolio" },
            { label: "Work by industry", href: "/industries" },
            { label: "Pricing", href: "/pricing" },
            { label: "Guides", href: "/blog" },
            { label: "About Mike", href: "/about" },
            { label: "Newsletter", href: "/newsletter" },
            { label: "Contact", href: "/contact" },
            { label: "Privacy policy", href: "/privacy-policy" },
          ]} />
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-ink/10 pt-6 text-[13px] text-ink-3 sm:flex-row">
          <span>© {new Date().getFullYear()} {BRAND}</span>
          <span>{TOWN}, {STATE} {ZIP}</span>
        </div>
      </div>
    </footer>
  );
}
