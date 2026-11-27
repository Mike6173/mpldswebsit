// Service pages: /services/<slug>. Plain English, short. No prices or promises.

export interface Service {
  slug: string;
  name: string;
  short: string;
  seoTitle: string; // under 60 characters (the brand is added by the layout template)
  seoDescription: string; // under 160 characters
  h1: string;
  intro: string;
  image: string;
  imageAlt: string;
  imageHost: string;
  imageCaption: string;
  getTitle: string;
  get: { term: string; detail: string }[];
  faq: { question: string; answer: string }[];
  guide?: string; // related blog slug
}

export const SERVICES: Service[] = [
  {
    slug: "web-design",
    name: "Website & App Development",
    short: "New sites, redos, online stores and apps. Any platform. Built so Google can find you.",
    seoTitle: "Web Design & App Development in Marlboro, NJ",
    seoDescription:
      "Web design and app development in Marlboro, NJ. WordPress, Shopify, Squarespace, Wix or custom. SEO set up from day one. Call (732) 533-8578.",
    h1: "Websites and apps for Marlboro businesses",
    intro:
      "New site, a redo of an old one, an online store or an app. I build it, set it up so people can find you on Google, and get it live.",
    image: "/work/aquapro.jpg",
    imageAlt: "Aqua-Pro Restoration website built by MPL Digital Services",
    imageHost: "aquapro-restoration.com",
    imageCaption: "A site I built for Aqua-Pro Restoration",
    getTitle: "What you get",
    get: [
      { term: "Built for phones first", detail: "Most of your visitors are on their phone. The site is laid out for that before anything else." },
      { term: "Built to show up on Google", detail: "Fast pages, clear titles and your town on the page, so you come up when people nearby search for what you do." },
      { term: "Easy ways to reach you", detail: "A call button and a quote form on every page. Form messages go straight to your email." },
      { term: "Your own domain and email", detail: "I help you set up or move your domain so the site and email live under your business name." },
      { term: "Help after launch", detail: "Need a change later? Call or email me." },
    ],
    faq: [
      { question: "How much does a website cost?", answer: "It depends on how many pages you need and what the site has to do. Tell me what you're after and I'll give you a real price up front, in writing." },
      { question: "How long does it take?", answer: "A simple business site usually takes a couple of weeks once I have your info and photos. Stores and apps take longer. You get a timeline with the quote." },
      { question: "Can you fix my current website instead?", answer: "Yes. If your site is on WordPress, Shopify, Wix, Squarespace, GoDaddy or something similar, I can often update it instead of starting over." },
      { question: "Will I show up on Google?", answer: "I set up everything Google needs to find and understand your site. Ranking takes time, but it starts with doing the basics right, and most small business sites skip them." },
    ],
    guide: "wordpress-vs-shopify-vs-squarespace-vs-wix",
  },
  {
    slug: "social-media",
    name: "Social Media",
    short: "Posting, graphics and automation for Instagram, Facebook, TikTok and LinkedIn.",
    seoTitle: "Social Media Management in Marlboro, NJ",
    seoDescription:
      "Social media posting and automation for small businesses in Marlboro, NJ. Instagram, Facebook, TikTok and LinkedIn. Call (732) 533-8578.",
    h1: "Social media that runs itself",
    intro:
      "I can post for you, or set it up so your posts go out on their own. Instagram, Facebook, TikTok, LinkedIn, wherever your customers are.",
    image: "/work/modernsober.jpg",
    imageAlt: "Modern Sober online shop built by MPL Digital Services",
    imageHost: "modernsober.com",
    imageCaption: "An online shop I built for Modern Sober",
    getTitle: "What I can take off your plate",
    get: [
      { term: "Posting for you", detail: "I make the posts and put them out on a regular schedule so your pages don't go quiet." },
      { term: "Automation", detail: "Posts scheduled weeks ahead, and one post shared to every platform at once. Set it once and it keeps going." },
      { term: "Graphics", detail: "Clean, simple graphics made in Canva that match your brand." },
      { term: "Setup and cleanup", detail: "New accounts, fixing old profiles, bios and links, and making sure everything points back to your website." },
    ],
    faq: [
      { question: "Which platforms do you work with?", answer: "Instagram, Facebook, TikTok and LinkedIn are the main ones. If your customers are somewhere else, tell me." },
      { question: "Do I have to make the content?", answer: "No. Send me photos from your jobs or your shop when you have them and I'll handle the rest." },
      { question: "What does automation mean here?", answer: "Your posts get scheduled ahead of time and go out on their own, across all your accounts. You don't have to remember to post." },
    ],
    guide: "social-media-automation-small-business",
  },
  {
    slug: "tech-consulting",
    name: "Tech & AI Consulting",
    short: "Pick the right tools, set up AI and automations, and stop doing the same tasks by hand.",
    seoTitle: "Tech & AI Consulting in Marlboro, NJ",
    seoDescription:
      "Technology and AI consulting for small businesses in Marlboro, NJ. I set up AI tools and automations so you stop doing the same tasks by hand.",
    h1: "Tech and AI help, in plain English",
    intro:
      "Most businesses lose hours to work a computer could do. I help you pick the right tools, and I set up AI and automations so that work happens on its own.",
    image: "/work/onesource.jpg",
    imageAlt: "One Source Solutions website built by MPL Digital Services",
    imageHost: "one-source-solutions.com",
    imageCaption: "A site I built for One Source Solutions",
    getTitle: "What that looks like",
    get: [
      { term: "AI that helps your business", detail: "ChatGPT, Claude and other AI tools set up for your real work: answering common questions, writing drafts, sorting information." },
      { term: "Automations", detail: "Connect your apps so things happen on their own. A form gets filled out, the lead lands in your list, you get a text. No copy and paste." },
      { term: "Picking the right tools", detail: "Too many apps, or not sure which one to use? I'll help you figure out what you need and drop what you don't." },
      { term: "Spreadsheets and data", detail: "Messy Excel or Google Sheets cleaned up, plus simple reports that show you what's going on in your business." },
    ],
    faq: [
      { question: "I'm not a tech person. Is that a problem?", answer: "Not at all. That's the point. I explain things in plain English and set it up so you don't have to touch the technical side." },
      { question: "What kind of things can you automate?", answer: "Follow-up emails, moving leads from a form into a spreadsheet or CRM, booking reminders, invoices and social posts. If you do it the same way every time, it can probably be automated." },
      { question: "Is AI safe to use with my business info?", answer: "It can be, if it's set up right. I'll walk you through what gets shared and pick tools and settings that keep your info private." },
    ],
    guide: "ai-for-small-business",
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);

// What people come to Mike for. Used on the homepage "What do you need?" list.
export const NEEDS: { term: string; detail: string; href?: string }[] = [
  { term: "A new website", detail: "Built on whatever platform fits you, and set up so Google can find it.", href: "/services/web-design" },
  { term: "Fix my old website", detail: "Slow, broken or out of date. I can often fix it without starting over.", href: "/services/web-design" },
  { term: "An online store", detail: "Shopify or another store setup, with products, payments and shipping.", href: "/portfolio#ecommerce" },
  { term: "An app", detail: "iPhone and Android apps, for when a website is not enough.", href: "/services/web-design" },
  { term: "Show up on Google", detail: "Get your business on Google and Google Maps so local customers find you.", href: "/blog/google-business-profile-setup" },
  { term: "Social media", detail: "Posting, graphics and automation so your pages stay active.", href: "/services/social-media" },
  { term: "AI and automation", detail: "Set up AI tools and automations that save you hours each week.", href: "/services/tech-consulting" },
  { term: "Video editing", detail: "Coming soon." },
];
