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
];

export const ECOMMERCE_PROJECTS: Project[] = [
  { name: "Roma Syrups", url: "https://romasyrups.com", image: "/work/romasyrups.jpg", blurb: "Beverage systems and online catalog" },
  { name: "Modern Sober", url: "https://www.modernsober.com", image: "/work/modernsober.jpg", blurb: "Non-alcoholic lifestyle shop" },
];

export const ALL_PROJECTS = [...SERVICE_PROJECTS, ...ECOMMERCE_PROJECTS];
