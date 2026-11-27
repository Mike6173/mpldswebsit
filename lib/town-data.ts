// Town pages: /locations/<slug>. One page per town, each with its own local copy.
// Small neighbors go in `includes` (no thin doorway pages). Keep facts general and true:
// roads, county, well-known places. No statistics, client counts, prices or promises.
// Add new towns only when Search Console shows impressions for them.

export interface TownData {
  slug: string;
  name: string;
  county: string;
  includes?: string[];
  intro: string[];
  notes: { term: string; detail: string }[];
  nearby: string[]; // slugs of other town pages
  faq: { question: string; answer: string };
  seoTitle?: string; // set from Search Console wording later, under 60 characters
  seoDescription?: string;
}

const MON = "Monmouth County";

export const TOWNS: TownData[] = [
  {
    slug: "marlboro-nj",
    name: "Marlboro",
    county: MON,
    includes: ["Morganville"],
    intro: [
      "Marlboro is home. I live here, so if you run a business in town, we can sit down in person and go over what you need.",
      "Most businesses here sit along Route 9 and Route 79 or work out of a home office. Either way, when someone nearby searches for what you do, your site should come up and make it easy to call you. That is what I build.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. I'm in Marlboro, so meeting at your shop, office or a coffee place in town is easy." },
      { term: "Who I work with", detail: "Contractors, shops, restaurants, home service businesses and people starting something new." },
      { term: "Local search", detail: "Your town name on the right pages, Google Business Profile help and a sitemap Google can read, so people in Marlboro and Morganville find you." },
    ],
    nearby: ["manalapan-nj", "holmdel-nj", "colts-neck-nj", "freehold-nj", "matawan-nj", "old-bridge-nj"],
    faq: {
      question: "Is there a web designer in Marlboro, NJ?",
      answer: "Yes. MPL Digital Services is run by Mike Lopez out of Marlboro. I build websites, online stores and apps, handle social media, and help businesses set up AI and automation. Call (732) 533-8578.",
    },
    seoTitle: "Web Design in Marlboro, NJ | Websites, Apps & SEO",
    seoDescription:
      "Local web design in Marlboro, NJ by Mike Lopez. Websites, online stores, apps, SEO and social media for Marlboro and Morganville businesses. Call (732) 533-8578.",
  },
  {
    slug: "manalapan-nj",
    name: "Manalapan",
    county: MON,
    includes: ["Englishtown"],
    intro: [
      "Manalapan is right next door to Marlboro, so it's an easy drive to meet. Englishtown, the small borough that sits inside Manalapan, is covered too.",
      "A lot of Manalapan businesses are on Route 9 and Route 33 or serve the neighborhoods around them. When people search for a service here, they usually type the town name. Your site should say Manalapan and Englishtown clearly so Google can match you.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Manalapan and Englishtown are a short drive from Marlboro." },
      { term: "Good fit for", detail: "Home service businesses, shops and offices on Route 9 and Route 33, and anyone who needs a first website." },
      { term: "Local search", detail: "A page that names the towns you actually serve, plus Google Business Profile help." },
    ],
    nearby: ["marlboro-nj", "freehold-nj", "old-bridge-nj"],
    faq: {
      question: "Do you build websites for Manalapan businesses?",
      answer: "Yes. I'm in neighboring Marlboro and work with businesses in Manalapan and Englishtown. Call (732) 533-8578 or fill out the quote form.",
    },
  },
  {
    slug: "freehold-nj",
    name: "Freehold",
    county: MON,
    intro: [
      "Freehold covers two towns: Freehold Borough, the Monmouth County seat with its downtown Main Street, and Freehold Township around it, home to Freehold Raceway Mall and busy Route 9.",
      "Downtown shops and restaurants need a site that shows hours, a menu or products, and a map. Service businesses in the township need a site that gets calls. I build both.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Freehold is a short drive south of Marlboro." },
      { term: "Downtown businesses", detail: "Clean sites with hours, menus or products, directions and a way to order or book." },
      { term: "Service businesses", detail: "Call buttons on every page, a quote form and pages for the towns you serve." },
    ],
    nearby: ["manalapan-nj", "marlboro-nj", "colts-neck-nj"],
    faq: {
      question: "Do you work with businesses in Freehold Borough and Freehold Township?",
      answer: "Yes, both. I'm based in Marlboro, next door. Call (732) 533-8578 or fill out the quote form for a free quote.",
    },
  },
  {
    slug: "holmdel-nj",
    name: "Holmdel",
    county: MON,
    intro: [
      "Holmdel borders Marlboro to the north. It has a lot of professional offices, including the ones inside Bell Works, the old Bell Labs building that's now full of companies, shops and places to eat.",
      "Professional firms here usually need a site that looks sharp, explains what they do in plain English and makes it easy to book a call. That's the kind of site I build, and I keep the words simple.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Holmdel is right next to Marlboro." },
      { term: "Good fit for", detail: "Professional offices, consultants, medical and wellness practices, and local service businesses." },
      { term: "Tech and AI help", detail: "Setting up AI tools and automations for small teams so routine work happens on its own." },
    ],
    nearby: ["marlboro-nj", "colts-neck-nj", "matawan-nj"],
    faq: {
      question: "Do you build websites for Holmdel businesses?",
      answer: "Yes. I'm in Marlboro, next to Holmdel. Websites, apps, social media and AI help. Call (732) 533-8578.",
    },
  },
  {
    slug: "colts-neck-nj",
    name: "Colts Neck",
    county: MON,
    intro: [
      "Colts Neck borders Marlboro to the east and is known for its horse farms, farm stands and wide-open roads along Route 34 and Route 537.",
      "Farms, stables, landscapers and other small businesses here often run on word of mouth and a Facebook page. A simple website with your hours, photos and a way to reach you helps new customers find you when they search.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Colts Neck is right next to Marlboro." },
      { term: "Good fit for", detail: "Farms and farm stands, equestrian businesses, landscapers and other home service businesses." },
      { term: "Social media", detail: "Posts with real photos from your farm or jobs, scheduled ahead so your pages stay active." },
    ],
    nearby: ["marlboro-nj", "holmdel-nj", "freehold-nj"],
    faq: {
      question: "Can you build a simple website for a farm or small business in Colts Neck?",
      answer: "Yes. A simple site with your hours, photos, directions and a contact form is a good start. Call (732) 533-8578 for a free quote.",
    },
  },
  {
    slug: "matawan-nj",
    name: "Matawan",
    county: MON,
    includes: ["Aberdeen"],
    intro: [
      "Matawan is a small borough just north of Marlboro, next to Aberdeen and the Aberdeen-Matawan train station on the North Jersey Coast Line.",
      "Small downtown shops, restaurants and service businesses here compete with bigger companies for the same searches. A fast site that names Matawan and Aberdeen, with a clear call button, gives you a fair shot.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Matawan is a short drive from Marlboro." },
      { term: "Good fit for", detail: "Shops, restaurants, salons and home service businesses in Matawan and Aberdeen." },
      { term: "Local search", detail: "Your towns named on the page, a Google Business Profile that matches your site, and fast load times." },
    ],
    nearby: ["marlboro-nj", "holmdel-nj", "old-bridge-nj"],
    faq: {
      question: "Do you work with businesses in Matawan and Aberdeen?",
      answer: "Yes. I'm in Marlboro, a short drive away. Call (732) 533-8578 or fill out the form for a free quote.",
    },
  },
  {
    slug: "old-bridge-nj",
    name: "Old Bridge",
    county: "Middlesex County",
    intro: [
      "Old Bridge is just over the county line in Middlesex County, right next to Marlboro. A lot of its businesses sit along Route 9, Route 18 and Route 516.",
      "Busy road, lots of competition. A site that loads fast on a phone, shows exactly what you do and puts your phone number front and center is what gets the call.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Old Bridge borders Marlboro." },
      { term: "Good fit for", detail: "Shops and service businesses on Route 9, Route 18 and Route 516, and contractors who serve the area." },
      { term: "Fixing an old site", detail: "Slow or outdated site? I can often fix it up instead of starting over." },
    ],
    nearby: ["marlboro-nj", "manalapan-nj", "matawan-nj"],
    faq: {
      question: "Do you build websites for Old Bridge businesses?",
      answer: "Yes. Old Bridge is next to Marlboro, where I'm based. Call (732) 533-8578 for a free quote.",
    },
  },
];

export const getTown = (slug: string) => TOWNS.find((t) => t.slug === slug);
