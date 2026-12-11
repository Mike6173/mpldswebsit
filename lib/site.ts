// Business facts, one source of truth. Only verified facts go here.
// Confirmed by Mike: name, Marlboro NJ, phone, email, services. No reviews or Google Business Profile yet.
// Do not add numbers, years, prices, ratings or claims that are not on this list.

export const SITE_URL = "https://mpldigitalservices.com";
export const BRAND = "MPL Digital Services";
export const SHORT = "MPLDS";
export const OWNER = "Mike Lopez";

export const PHONE = "(732) 533-8578";
export const PHONE_HREF = "tel:+17325338578";
export const EMAIL = "mpldigitalservices@gmail.com";

export const TOWN = "Marlboro";
export const STATE = "NJ";
export const ZIP = "07746";
export const COUNTY = "Monmouth County";

// Quote and newsletter forms post here (free Formspree plan, sends to EMAIL)
export const FORMSPREE = "https://formspree.io/f/xeevdgbr";

export const PLATFORMS: { name: string; note: string }[] = [
  { name: "WordPress", note: "Most flexible for service businesses and blogs" },
  { name: "Shopify", note: "Best fit for online stores" },
  { name: "Squarespace", note: "Simple to edit yourself" },
  { name: "Wix", note: "Simple to edit yourself" },
  { name: "Webflow", note: "Design-heavy marketing sites" },
  { name: "GoDaddy", note: "Fixes and updates to existing sites" },
  { name: "Custom code", note: "Fast sites built from scratch (like this one)" },
  { name: "iPhone & Android apps", note: "When a website is not enough" },
];

export type Project = { name: string; url: string; image: string; blurb: string };

export const SERVICE_PROJECTS: Project[] = [
  { name: "Aqua-Pro Restoration", url: "https://aquapro-restoration.com", image: "/work/aquapro.jpg", blurb: "Water damage restoration, Long Island & NYC" },
  { name: "One Source Solutions", url: "https://one-source-solutions.com", image: "/work/onesource.jpg", blurb: "Facility maintenance" },
  { name: "Diverse Dynamics", url: "https://diversedynamicsinc.com", image: "/work/diversedynamics.jpg", blurb: "Cleaning and property services" },
  { name: "Upgrade Services", url: "https://upgradeserve.com", image: "/work/upgrade.jpg", blurb: "Commercial window cleaning" },
  { name: "Gradiant Services", url: "https://gradiantserve.com", image: "/work/gradiant.jpg", blurb: "Painting, commercial & residential" },
  { name: "Global BMU", url: "https://globalbmu.com", image: "/work/globalbmu.jpg", blurb: "Facade access equipment" },
  { name: "V&S Home Inspection", url: "https://www.vshomeinspectioninc.com", image: "/work/vshome.jpg", blurb: "Home inspections, Staten Island & NJ" },
];

export const ECOMMERCE_PROJECTS: Project[] = [
  { name: "Roma Syrups", url: "https://romasyrups.com", image: "/work/romasyrups.jpg", blurb: "Beverage systems and online catalog" },
  { name: "Modern Sober", url: "https://www.modernsober.com", image: "/work/modernsober.jpg", blurb: "Non-alcoholic lifestyle shop" },
];

export const ALL_PROJECTS = [...SERVICE_PROJECTS, ...ECOMMERCE_PROJECTS];

// Prices (set Nov 30, 2026, then lowered about 20% at Mike's request, under the going rate for freelance small business work:
// 5-page sites usually $1,500 to $5,000, Shopify stores $2,000 to $10,000, social media $500 to $2,000 a month).
// Change them here and every page updates. "from" = starting price; the final price is always quoted in writing.
export type Price = { slug: string; name: string; price: number; unit?: string; from?: boolean; includes: string[]; href: string };
export const PRICING: Price[] = [
  {
    slug: "starter-website", name: "Starter website", price: 1200, href: "/services/small-business-website-design",
    includes: ["Up to 5 pages", "Built for phones first", "Call button and quote form", "Google setup (titles, sitemap, Search Console)", "Domain and business email help"],
  },
  {
    slug: "business-website", name: "Business website", price: 2250, href: "/services/small-business-website-design",
    includes: ["Up to 12 pages", "A page for each service", "Pages for the towns you serve", "Google Business Profile setup", "Everything in the starter site"],
  },
  {
    slug: "online-store", name: "Online store", price: 2400, from: true, href: "/services/web-design/online-stores",
    includes: ["Shopify store set up and designed", "Up to 25 products loaded", "Payments, shipping and taxes set up", "Built for phones first"],
  },
  {
    slug: "website-redesign", name: "Website redesign", price: 950, from: true, href: "/services/website-redesign",
    includes: ["New design for your current site", "Old page addresses kept or redirected", "Faster on phones", "Any platform"],
  },
  {
    slug: "hosting", name: "Website hosting", price: 20, unit: "/month", href: "/services/website-hosting",
    includes: ["Your site hosted on my server", "Security certificate (https)", "I keep it online and running"],
  },
  {
    slug: "hosting-maintenance", name: "Hosting and maintenance", price: 100, unit: "/month", href: "/services/website-hosting",
    includes: ["Everything in hosting", "Up to 2 hours of updates and fixes a month", "Text, photo and price changes", "Plugin and platform updates"],
  },
  {
    slug: "social-media", name: "Social media management", price: 350, unit: "/month", href: "/services/social-media",
    includes: ["Up to 3 platforms", "12 posts a month, made and scheduled", "Canva graphics", "No long contract"],
  },
  {
    slug: "automation", name: "Automation or AI setup", price: 325, from: true, href: "/services/business-automation",
    includes: ["One automation set up and tested", "For example: form leads go to a list and you get a text", "Plain English walkthrough"],
  },
  {
    slug: "tech-help", name: "Tech and AI help", price: 60, unit: "/hour", href: "/services/tech-consulting",
    includes: ["Fixes, setup and advice", "In person around Monmouth County or online"],
  },
];
// Multi-site discounts (owner's offer): 20% off your second website, 20% off your fifth.
export const DISCOUNTS = { second: 20, fifth: 20 };
export const money = (n: number) => "$" + n.toLocaleString("en-US");
export const priceLabel = (p: Price) => (p.from ? "from " : "") + money(p.price) + (p.unit ?? "");
export const STARTING_PRICE = PRICING[0].price;
export const NEGOTIABLE = "All plans are up for negotiation. Give me a call and we can talk about price even further.";
