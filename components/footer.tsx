import Link from "next/link";
import { Logo } from "@/components/logo";
import { SERVICES } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { BRAND, COUNTY, EMAIL, PHONE, PHONE_HREF, STATE, TOWN, ZIP } from "@/lib/site";

function Col({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="text-sm font-bold text-[#8cc4f5] mb-4">{title}</h2>
      <ul className="space-y-2 text-sm text-gray-300">
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-navy-deep text-white pb-20 sm:pb-0">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div>
            <Link href="/" aria-label={`${BRAND} home`} className="inline-flex">
              <Logo tone="white" className="text-[22px]" />
            </Link>
            <p className="text-sm text-gray-300 mt-4 max-w-md">
              Websites, apps, social media and tech help for small businesses. Run by Mike Lopez out of {TOWN}, {STATE}.
            </p>
          </div>
          <a href={PHONE_HREF} className="font-heading text-2xl font-extrabold hover:text-[#8cc4f5]">{PHONE}</a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <Col title="Services" links={[...SERVICES.map((s) => ({ label: s.name, href: `/services/${s.slug}` })), { label: "All services", href: "/services" }]} />
          <Col title="Areas" links={[...TOWNS.map((t) => ({ label: `${t.name}, NJ`, href: `/locations/${t.slug}` })), { label: "All areas", href: "/locations" }]} />
          <Col title="More" links={[
            { label: "Website Portfolio", href: "/portfolio" },
            { label: "Guides", href: "/blog" },
            { label: "About Mike", href: "/about" },
            { label: "Newsletter", href: "/newsletter" },
            { label: "Contact", href: "/contact" },
            { label: "Privacy policy", href: "/privacy-policy" },
          ]} />
          <div>
            <h2 className="text-sm font-bold text-[#8cc4f5] mb-4">Contact</h2>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href={PHONE_HREF} className="text-white text-lg font-bold hover:underline">{PHONE}</a></li>
              <li><a href={`mailto:${EMAIL}`} className="hover:text-white break-all">{EMAIL}</a></li>
              <li>{TOWN}, {STATE} {ZIP}</li>
              <li>Serving {COUNTY} and remote clients</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <span>© {new Date().getFullYear()} {BRAND}</span>
          <span>{TOWN} · Manalapan · Holmdel · Colts Neck · Freehold · Matawan · Old Bridge</span>
        </div>
      </div>
    </footer>
  );
}
