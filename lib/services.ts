// Service pages: /services/<slug>. Plain English, short. Prices come from PRICING in lib/site.ts.
import { PRICING, DISCOUNTS, money } from "./site";
const price = (slug: string) => money(PRICING.find((p) => p.slug === slug)!.price);
const STARTER = price("starter-website");
const BUSINESS = price("business-website");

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
  more?: { title: string; rows: { term: string; detail: string }[] }; // extra section under the main list
  guide?: string; // related blog slug
  parent?: string; // focus pages: slug of the main service they belong to
}

export const SERVICES: Service[] = [
  {
    slug: "web-design",
    name: "Website & App Development",
    short: "New sites, redos, online stores and apps. Any platform. Built so Google can find you.",
    seoTitle: "Web Design & App Development in Marlboro, NJ",
    seoDescription:
      `Web design in Marlboro, NJ. Small business sites from ${STARTER} on WordPress, Shopify, Squarespace, Wix or custom. Google setup included. (732) 533-8578.`,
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
      { term: "Help after launch", detail: `Need a change later? Call or email me. Or pick hosting and maintenance for ${price("hosting-maintenance")} a month with up to 2 hours of updates included.` },
    ],
    faq: [
      { question: "How much does a website cost?", answer: `A starter site with up to 5 pages is ${STARTER} and a business site with up to 12 pages is ${BUSINESS}. Everything is listed on the pricing page, and all plans are up for negotiation, so give me a call and we can talk about price.` },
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
    seoTitle: "Social Media Management for Small Businesses, NJ",
    seoDescription:
      `Social media management for small businesses from ${price("social-media")} a month. Posts made and scheduled for Instagram, Facebook, TikTok and LinkedIn. (732) 533-8578.`,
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
    seoTitle: "AI Automation & Tech Help for Small Businesses",
    seoDescription:
      "AI automation for small businesses in NJ. I set up AI tools and automations so you stop doing the same tasks by hand. Plain English. Call (732) 533-8578.",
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

// Focus pages: aimed at what people actually type into Google when the town doesn't matter
// ("small business website design", "website for a new business", "website redesign").
// Same template as the main services. Facts only: no prices, no promises.
export const FOCUS_PAGES: Service[] = [
  {
    slug: "small-business-website-design",
    parent: "web-design",
    name: "Small Business Website Design",
    short: "A real website for a small business: clear, fast on phones, and set up to bring in calls.",
    seoTitle: `Small Business Website Design from ${STARTER}`,
    seoDescription:
      `Small business websites from ${STARTER}. Clear pages, fast on phones, a call button on every page and Google setup included. Mike Lopez, (732) 533-8578.`,
    h1: "Websites for small businesses",
    intro:
      "Your website has one job: get people to call you or ask for a quote. I build small business sites that explain what you do in plain words, load fast on phones and make it easy to reach you.",
    image: "/work/upgrade.jpg",
    imageAlt: "Upgrade Services window cleaning website built by MPL Digital Services",
    imageHost: "upgradeserve.com",
    imageCaption: "A small business site I built for Upgrade Services",
    getTitle: "What a small business site needs",
    get: [
      { term: "Say what you do, fast", detail: "Someone should know what you do and where you work within a few seconds of landing on the page. No slogans they have to figure out." },
      { term: "A page for each service", detail: "One page per thing you sell. It helps people find the right answer and it gives Google more ways to show you." },
      { term: "Call and quote buttons", detail: "A call button on every page and a short quote form that goes straight to your email." },
      { term: "Built for phones", detail: "Most people will see your site on a phone. Big text, quick loading and nothing that gets in the way." },
      { term: "Set up for Google", detail: "Titles, descriptions, your service area and the behind-the-scenes info Google reads, done right from the start." },
      { term: "Something you own", detail: "Your domain and accounts in your name. If you ever want to move on, you can." },
    ],
    more: {
      title: "Which size fits your business",
      rows: [
        { term: "You do one main thing", detail: `A painter, a barber or a dog groomer can do well with 5 pages: home, services, about, contact and one page for the work you want most. That's the starter site at ${STARTER}.` },
        { term: "You offer several services", detail: `If people search for each job separately, each job needs its own page. A cleaning company might have house cleaning, office cleaning and move-outs. The business site at ${BUSINESS} has room for that, up to 12 pages.` },
        { term: "You go to your customers", detail: "Name the towns you work in, and give the main ones their own page with something true about working there. A list of 40 town names at the bottom of the page doesn't help anybody." },
        { term: "Customers come to you", detail: "Put your address, hours, parking and a tap-for-directions link near the top. For a restaurant or salon, the menu or price list should be a normal page, not a PDF people have to pinch and zoom." },
        { term: "You sell products", detail: `That's a store, not a regular site. Online stores start at ${price("online-store")}. If you only sell a few things, ask me first, because a simple payment link on a regular site may be enough.` },
        { term: "What I need from you", detail: "A phone call about your business, your logo if you have one, photos of your real work (phone photos are fine) and a list of your services. A simple site usually takes a couple of weeks once I have those." },
        { term: "After it's live", detail: `You can edit it yourself, call me when something changes, or have me look after it. Hosting is ${price("hosting")} a month, or ${price("hosting-maintenance")} a month with up to 2 hours of updates.` },
      ],
    },
    faq: [
      { question: "What platform should a small business website be on?", answer: "It depends on how much you want to edit it yourself and what it has to do. Squarespace and Wix are easy to edit, WordPress is flexible, Shopify is best for selling online. I build on all of them and will tell you which one fits." },
      { question: "How many pages does a small business site need?", answer: "Usually a home page, a page for each main service, an about page and a contact page. More pages help later, like guides or the towns you serve, but you can start small and add them." },
      { question: "Do I have to write everything myself?", answer: "No. Tell me about your business on a call and I'll write it in plain English. You check it before anything goes live." },
      { question: "How much does a small business website cost?", answer: `A starter site with up to 5 pages is ${STARTER} and a business site with up to 12 pages is ${BUSINESS}. Everything is listed on the pricing page, and all plans are up for negotiation, so give me a call and we can talk about price.` },
    ],
    guide: "how-to-choose-a-web-designer",
  },
  {
    slug: "new-business-website",
    parent: "web-design",
    name: "Websites for New Businesses",
    short: "Just starting out? Domain, website, business email and Google, set up in the right order.",
    seoTitle: "Website for a New Business: Domain, Site & Google",
    seoDescription:
      `Starting a business? Domain, website, business email and Google profile set up in the right order. Websites from ${STARTER}. Call (732) 533-8578.`,
    h1: "Starting a business? Get online the right way",
    intro:
      "When you're new, nobody knows you exist yet. I get you set up in the right order: your name online, a simple website that explains what you do, an email that looks professional, and a spot on Google.",
    image: "/work/gradiant.jpg",
    imageAlt: "Gradiant Services painting website built by MPL Digital Services",
    imageHost: "gradiantserve.com",
    imageCaption: "A site I built for Gradiant Services",
    getTitle: "What I set up",
    get: [
      { term: "Your domain", detail: "A web address that matches your business name, registered in your name, not mine." },
      { term: "Business email", detail: "you@yourbusiness.com instead of a personal Gmail. It looks more trustworthy on quotes and invoices." },
      { term: "A starter website", detail: "Home, services, about and contact. Enough to look real and get calls, built so you can add more later." },
      { term: "Google Business Profile", detail: "The listing that shows up on Google Maps. I'll help you set it up and get it verified." },
      { term: "Social media accounts", detail: "Instagram and Facebook pages that match your website and point back to it." },
      { term: "Someone to call", detail: "When you're not sure about something tech related, you can just call me." },
    ],
    more: {
      title: "A new business checklist",
      rows: [
        { term: "Before you buy the domain", detail: "Say the name out loud and imagine giving it to someone over the phone. If you have to spell it, keep looking. Then check that the same name isn't already used by another business near you, and see if it's free on Facebook and Instagram." },
        { term: "Put it all in your name", detail: "Sign up for the domain, email and Google accounts yourself, or sit with me while we do it. Keep the logins in one safe place. A lot of owners find out years later that someone else controls their web address." },
        { term: "Use one name and one phone number", detail: "Write your business name, phone number and service area the same way on your website, Google profile, Facebook page and invoices. It's easier for customers, and it helps Google see that they all belong to one business." },
        { term: "No customers yet", detail: "You don't need to fake it. Say who you are, what you do, where you work and how to reach you. Leave out stock photos of other people's work, and add your own photos after your first few jobs." },
        { term: "What you can wait on", detail: "A blog, an app, a long list of town pages and paid ads can all come later. A phone number that's easy to find matters more in your first month." },
        { term: "Give Google some time", detail: "A brand new website usually won't show up high in search right away. Your first calls will more likely come from people you know, your truck or your cards. The site is where those people check you out before they call." },
        { term: "What it costs", detail: `A starter site with up to 5 pages is ${STARTER}, and help with your domain and business email is included. Hosting on my server is ${price("hosting")} a month. The domain and email service are billed to you by the company you buy them from.` },
      ],
    },
    faq: [
      { question: "Do I need a website if I just started?", answer: "Yes, even a small one. People look you up before they call, and a simple site with your services, area and phone number makes you look like a real business." },
      { question: "What should I set up first?", answer: "Your domain and business email first, then the website, then your Google Business Profile, then social media. That way everything uses the same name, phone number and link." },
      { question: "Can we start small and grow the site later?", answer: "Yes. That's usually the smart way. Start with the pages you need now and add services, photos and guides as the business grows." },
      { question: "Can you help me pick a business name for the domain?", answer: "I can check which domain names are open and help you pick one that's short and easy to say over the phone." },
      { question: "How much does a website for a new business cost?", answer: `My starter site is ${STARTER} for up to 5 pages, with help setting up your domain and business email. All plans are up for negotiation, so give me a call and we can talk about price.` },
    ],
    guide: "google-business-profile-setup",
  },
  {
    slug: "website-redesign",
    parent: "web-design",
    name: "Website Redesign",
    short: "Old, slow or hard to use? I redo it without losing what Google already knows about you.",
    seoTitle: `Website Redesign for Small Businesses from ${price("website-redesign")}`,
    seoDescription:
      `Website redesign from ${price("website-redesign")}. A clean, fast site that works on phones, without losing your Google rankings. Any platform. (732) 533-8578.`,
    h1: "Redo your website without starting from zero",
    intro:
      "If your site looks dated, loads slowly or nobody calls from it, a redesign can fix that. I rebuild it so it's clear and fast, and I keep the pages and links Google already knows so you don't drop off the map.",
    image: "/work/aquapro.jpg",
    imageAlt: "Aqua-Pro Restoration website rebuilt by MPL Digital Services",
    imageHost: "aquapro-restoration.com",
    imageCaption: "Aqua-Pro Restoration, a site I rebuilt",
    getTitle: "How I handle a redesign",
    get: [
      { term: "Look at what works now", detail: "Before changing anything, I check which pages people actually visit and what Google shows you for, so the good stuff stays." },
      { term: "Keep your Google spot", detail: "Old page addresses get pointed to the new ones, so links and rankings carry over instead of breaking." },
      { term: "Clearer pages", detail: "Plain words about what you do, where you work and how to reach you. Less clutter." },
      { term: "Fast on phones", detail: "Slow sites lose people. The new site is built to load quickly on a phone." },
      { term: "Same platform or a new one", detail: "I can redo it on WordPress, Wix, Squarespace, Shopify or GoDaddy, or move you to something that fits better." },
    ],
    more: {
      title: "Redesign, repair or start over",
      rows: [
        { term: "A few fixes will do", detail: `The site looks fine and loads fast, but the phone number is hard to find, the form is broken or the text is out of date. That's hourly work at ${price("tech-help")} an hour, not a redesign.` },
        { term: "A redesign makes sense", detail: `Your services and photos are still right, but the site looks old, is hard to use on a phone or doesn't ask people to call. Redesigns start at ${price("website-redesign")}.` },
        { term: "Starting over makes sense", detail: `The business has changed, there's almost nothing on the site worth keeping, or nobody can get into the account anymore. A new starter site is ${STARTER}.` },
        { term: "Check it on your phone", detail: "Open your site on your phone with the wifi off. Count how long it takes to show up, see if you can call with one tap, then send yourself a message through the form. If any of those fail, start there." },
        { term: "What I save first", detail: "Your page addresses, your text and photos, and the pages that already bring in visitors from Google. If you have Search Console or analytics, I look there before deciding what goes." },
        { term: "What changes the price", detail: "How many pages you have, whether the text needs rewriting, whether you're moving to a different platform, and extras like booking or a store. You get the price in writing before I start." },
        { term: "Lost your login", detail: "It happens a lot, especially when someone else built the site. Look for old emails or bills from the domain or hosting company. Whoever owns the domain account controls the web address, so that's the first thing to sort out." },
      ],
    },
    faq: [
      { question: "Will a redesign hurt my Google rankings?", answer: "It can if it's done carelessly, because old page addresses break. I keep or redirect every old address so Google follows you to the new site." },
      { question: "Can you redesign my site on the platform I already use?", answer: "Usually, yes. If your current platform is holding you back, I'll explain why and what moving would involve before doing anything." },
      { question: "Do I need a redesign or just some fixes?", answer: "Sometimes a few fixes are enough: a clearer home page, a call button, faster loading. I'll tell you honestly which one you need." },
      { question: "How much does a website redesign cost?", answer: `My redesigns start at ${price("website-redesign")}. The final price depends on how many pages you have and whether you're changing platforms. All plans are up for negotiation, so give me a call and we can talk about price.` },
      { question: "What do you need from me?", answer: "Access to your current site and domain, and a short call about what's working and what isn't. Photos of your work help a lot." },
    ],
    guide: "how-to-choose-a-web-designer",
  },
  {
    slug: "affordable-website-design",
    parent: "web-design",
    name: "Affordable Website Design",
    short: "A good website without paying for things you don't need. Clear price up front.",
    seoTitle: `Affordable Website Design from ${STARTER}`,
    seoDescription:
      `Affordable small business websites from ${STARTER}, 20% off your second site. You deal with me directly and get a written price up front. (732) 533-8578.`,
    h1: "A good website that fits your budget",
    intro:
      "Cheap shouldn't mean a site that never gets you a call. I keep the cost down by building only what your business needs, on a platform that fits your budget, and you get the price in writing before I start.",
    image: "/work/diversedynamics.jpg",
    imageAlt: "Diverse Dynamics cleaning website built by MPL Digital Services",
    imageHost: "diversedynamicsinc.com",
    imageCaption: "A site I built for Diverse Dynamics",
    getTitle: "How the cost stays down",
    get: [
      { term: "You deal with me", detail: "No sales team or account managers between us. You talk to the person building your site." },
      { term: "Only what you need", detail: "Start with the pages that bring in work. Add more later when it makes sense." },
      { term: "The right platform", detail: "Some platforms cost less per month and are easy to edit yourself. I'll point you to the one that fits your budget." },
      { term: "Price in writing", detail: "You know the price before any work starts. No surprise bills." },
      { term: "No cutting corners on the basics", detail: "Even a small site gets a call button, a quote form, phone-friendly pages and Google setup." },
    ],
    more: {
      title: "What your budget gets you",
      rows: [
        { term: `Around ${STARTER}`, detail: "A starter site with up to 5 pages. For most small businesses that's home, services, about, contact and one page for the job you want more of. The call button, quote form, Google setup and help with your domain and business email are included." },
        { term: `Around ${BUSINESS}`, detail: "A business site with up to 12 pages, so each service and the main towns you work in get their own page. Google Business Profile setup is included." },
        { term: "You already have a site", detail: `A redesign starts at ${price("website-redesign")}, which is less than starting over. If it only needs a few fixes, I charge ${price("tech-help")} an hour, and I'll tell you if that's all it needs.` },
        { term: "Not ready to spend that yet", detail: `Start with a free Google Business Profile and a simple page you build yourself on Wix or Squarespace. If you get stuck, I can help by the hour. You can also call me and we can talk about the price.` },
        { term: "What can wait", detail: "Online booking, a store, a blog and extra town pages. They're useful later, but they add cost, and a new site can bring in calls without them." },
        { term: "What shouldn't be cut", detail: "A domain in your own name, a phone number people can tap, a page that says exactly what you do and where, and real photos of your work." },
        { term: "A second website", detail: `It's ${DISCOUNTS.second}% off. A second starter site would be ${money(PRICING[0].price * (1 - DISCOUNTS.second / 100))} instead of ${STARTER}.` },
      ],
    },
    faq: [
      { question: "What's the cheapest way to get a business website?", answer: `My starter site is ${STARTER} for up to 5 pages. Keep it small, pick a platform with a low monthly cost and use your own photos. Tell me your budget and I'll tell you what you can get for it.` },
      { question: "Is a cheap website builder good enough?", answer: "Builders like Wix and Squarespace can work fine for a small business if they're set up right. The problem is usually the setup, not the builder." },
      { question: "Are there monthly costs after the site is built?", answer: `Your domain (around $10 to $25 a year) and hosting. I host sites for ${price("hosting")} a month, or ${price("hosting-maintenance")} a month with up to 2 hours of updates included. On Squarespace, Wix or Shopify you pay their plan directly instead.` },
      { question: "Will a lower-cost site still show up on Google?", answer: "It can. Showing up on Google comes from doing the basics right: clear titles, a page for each service, your service area and fast pages. None of that needs a big budget." },
    ],
    guide: "wordpress-vs-shopify-vs-squarespace-vs-wix",
  },
  {
    slug: "website-hosting",
    parent: "web-design",
    name: "Website Hosting & Maintenance",
    short: "Your site kept online, secure and up to date, with someone local to call when it needs a change.",
    seoTitle: `Website Hosting & Maintenance from ${price("hosting")}/month`,
    seoDescription:
      `Small business website hosting for ${price("hosting")} a month, or ${price("hosting-maintenance")} a month with up to 2 hours of updates. Marlboro, NJ. Call (732) 533-8578.`,
    h1: "Website hosting and upkeep for small businesses",
    intro:
      `A website has to live somewhere. I host small business sites on my server for ${price("hosting")} a month, or ${price("hosting-maintenance")} a month with up to 2 hours of updates and fixes included. You get one person to call when something needs changing, based in Marlboro and working around Monmouth County.`,
    image: "/work/globalbmu.jpg",
    imageAlt: "Global BMU website built by MPL Digital Services",
    imageHost: "globalbmu.com",
    imageCaption: "A site I built for Global BMU",
    getTitle: "What you get",
    get: [
      { term: `Hosting, ${price("hosting")} a month`, detail: "Your site on my server, with a security certificate so it loads over https. I keep it online and running." },
      { term: `Hosting and maintenance, ${price("hosting-maintenance")} a month`, detail: "Everything in hosting, plus up to 2 hours a month of updates and fixes." },
      { term: "Changes when you need them", detail: "New prices, new photos, a new service, updated hours. Send it over and it gets done." },
      { term: "Updates kept current", detail: "Plugin and platform updates handled on the maintenance plan, so the site doesn't fall behind." },
      { term: "One person to call", detail: "No support tickets or call centers. You call (732) 533-8578 and talk to me." },
      { term: "Up for negotiation", detail: "All plans are up for negotiation. If you have more than one site or need something different, call and we can work it out." },
    ],
    more: {
      title: "Which plan you need, if any",
      rows: [
        { term: "Hosting only fits", detail: `Your site rarely changes, or you're happy to make small edits yourself. You pay ${price("hosting")} a month, which is ${money(12 * PRICING.find((p) => p.slug === "hosting")!.price)} a year, and if something comes up you can still call me at ${price("tech-help")} an hour.` },
        { term: "Maintenance fits", detail: `Your prices, photos, hours or services change most months, or your site runs on plugins that need updating. Two hours of hourly help would be ${money(2 * PRICING.find((p) => p.slug === "tech-help")!.price)}, so if you use the time most months, the ${price("hosting-maintenance")} plan costs less.` },
        { term: "You don't need either", detail: "Your site is on Squarespace, Wix or Shopify and you're comfortable changing it. Hosting is already part of what you pay them, so don't pay for it twice." },
        { term: "What two hours covers", detail: "Small jobs like swapping photos, changing prices, adding a service to a list, posting holiday hours or fixing a form. A new section or a whole new page may take longer. If it will, I tell you the price before I start." },
        { term: "Domain and hosting", detail: "Two different things, often on two different bills. The domain is your web address. Hosting is where the site itself lives. If the domain runs out, your site and any email that uses it stop working, so keep it in your own name with a card that's up to date." },
        { term: "Moving from another host", detail: "Don't cancel the old hosting first. The safe order is to copy the site, test the copy, point the domain at it, then cancel the old plan once everything works. If your email runs through the old host, sort that out before anything gets switched." },
        { term: "What to ask any host", detail: "What does it cost after the first year? Who do I call when the site is down? Are backups included, and how do I get one? Can I take my site with me if I leave? Ask me the same questions." },
      ],
    },
    faq: [
      { question: "How much does website hosting cost for a small business?", answer: `My hosting is ${price("hosting")} a month. Hosting with maintenance is ${price("hosting-maintenance")} a month and includes up to 2 hours of updates and fixes. Your domain name is separate, usually around $10 to $25 a year.` },
      { question: "What's the difference between hosting and maintenance?", answer: "Hosting keeps your site online. Maintenance means someone also keeps it updated and makes your changes, like new photos, prices or services, so you don't have to." },
      { question: "My site is on Squarespace, Wix or Shopify. Do I need your hosting?", answer: "No. Those platforms host the site for you as part of their monthly plan. I can still help with updates and changes. Call and we can work out a price that fits." },
      { question: "Can you host a site someone else built?", answer: "Often, yes, depending on how it was built. Call (732) 533-8578 and tell me what you have, and I'll tell you honestly whether moving it makes sense." },
    ],
    guide: "how-much-does-a-small-business-website-cost",
  },
  {
    slug: "business-automation",
    parent: "tech-consulting",
    name: "Small Business Automation",
    short: "Stop copying and pasting. Leads, follow-ups, reminders and posts that happen on their own.",
    seoTitle: "Small Business Automation: Leads, Follow-Ups & More",
    seoDescription:
      `Small business automation from ${price("automation")}: leads into a list, follow-up emails, booking reminders and posts that run on their own. (732) 533-8578.`,
    h1: "Automate the busywork in your business",
    intro:
      "If you do the same task the same way every week, a computer can probably do it for you. I connect the apps you already use so leads, follow-ups, reminders and posts happen on their own.",
    image: "/work/onesource.jpg",
    imageAlt: "One Source Solutions website built by MPL Digital Services",
    imageHost: "one-source-solutions.com",
    imageCaption: "A site I built for One Source Solutions",
    getTitle: "Things worth automating",
    get: [
      { term: "New leads", detail: "Someone fills out your form and they land in your list or spreadsheet, and you get a text right away." },
      { term: "Follow-ups", detail: "A thank-you email after a quote, and a reminder a few days later if they haven't answered." },
      { term: "Booking reminders", detail: "Customers get a reminder before an appointment, so fewer people forget." },
      { term: "Social media posts", detail: "Posts scheduled weeks ahead and shared to every account at once." },
      { term: "Invoices and paperwork", detail: "Invoices and documents filled in from information you already have, instead of typing it again." },
      { term: "AI where it helps", detail: "AI tools that draft replies, sort messages or summarize information, set up for your real work." },
    ],
    more: {
      title: "How to pick what to automate first",
      rows: [
        { term: "Look for the boring job", detail: "For one week, write down every task you do more than once: typing a customer's info into a list, sending the same email, chasing an appointment. The one you do most, the same way every time, is usually the best place to start." },
        { term: "Start with missed leads", detail: "If you're on a job when someone asks for a quote, you might not see it until that night. A good first setup saves the request to a list, texts you, and sends the customer a short note saying you got it." },
        { term: "A cleaning company", detail: "A quote form asks for the size of the place and how often. The answers go into a sheet, the owner gets a text, and a reminder goes to the customer the day before the visit." },
        { term: "A contractor", detail: "After an estimate goes out, a polite follow-up is sent a few days later if there's no answer. When the job is marked done, the customer gets a thank-you and the invoice is ready to check." },
        { term: "A shop or restaurant", detail: "Holiday hours, specials and new items get written once, then scheduled to every social media account, so nobody has to post during a busy shift." },
        { term: "What to keep doing yourself", detail: "Prices for unusual jobs, complaints and anything sensitive should come from a person. I can have a draft written for you, but you read it before it goes out." },
        { term: "What it costs", detail: `Setups start at ${price("automation")} for one automation, set up and tested, with a plain English walkthrough. Some apps charge their own monthly fee. If yours needs one, I tell you before we start.` },
        { term: "If something breaks", detail: `Automations can stop when an app changes or a password is updated. I show you how to tell that it's still running, and you can call me to fix it. Help is ${price("tech-help")} an hour.` },
      ],
    },
    faq: [
      { question: "What can a small business automate?", answer: "Anything you do the same way every time: moving leads from a form into a list, follow-up emails, appointment reminders, invoices and social posts are the most common." },
      { question: "Do I need new software?", answer: "Often not. Most of the time I connect the apps you already use, like your email, calendar, Google Sheets and forms." },
      { question: "I'm not a tech person. Can I still use this?", answer: "Yes. I set it up and explain it in plain English. Once it's running you mostly don't have to touch it." },
      { question: "Is AI automation safe for customer information?", answer: "It can be when it's set up right. I'll show you what gets shared and choose tools and settings that keep your information private." },
      { question: "How much does small business automation cost?", answer: `My setups start at ${price("automation")} for one automation. The price goes up with the number of steps and apps involved. All plans are up for negotiation, so give me a call and we can talk about price.` },
    ],
    guide: "ai-for-small-business",
  },
];

export const ALL_SERVICE_PAGES: Service[] = [...SERVICES, ...FOCUS_PAGES];
export const getService = (slug: string) => ALL_SERVICE_PAGES.find((s) => s.slug === slug);
export const focusFor = (parent: string) => FOCUS_PAGES.filter((f) => f.parent === parent);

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
