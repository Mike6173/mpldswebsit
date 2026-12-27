// Industry pages, built around the real sites Mike has made.
//   /services/web-design/<slug>   e.g. "Water Restoration Web Design"
//   /services/social-media/<slug> e.g. "Social Media for Window Cleaning Companies"
// Only describe what is visible on the live client sites. No results, numbers or claims
// about running a client's social media unless Mike confirms it.

import { SERVICE_PROJECTS, ECOMMERCE_PROJECTS, PRICING, NEGOTIABLE, priceLabel, type Project } from "@/lib/site";

const storePrice = PRICING.find((p) => p.slug === "online-store")!;
const starterPrice = PRICING.find((p) => p.slug === "starter-website")!;
const businessPrice = PRICING.find((p) => p.slug === "business-website")!;
const redesignPrice = PRICING.find((p) => p.slug === "website-redesign")!;

const byName = (n: string): Project => [...SERVICE_PROJECTS, ...ECOMMERCE_PROJECTS].find((p) => p.name === n)!;

export interface Industry {
  slug: string;
  trade: string; // "Water Restoration"
  who: string; // "restoration companies"
  projects: Project[];
  web: {
    title: string; // under 60 characters (layout adds " | MPLDS")
    description: string; // under 160 characters
    h1: string;
    intro: string;
    needs: { term: string; detail: string }[];
    built: string; // one plain sentence about the real project
    advice?: { term: string; detail: string }[]; // extra section for pages people search for by name
    costAnswer?: string; // replaces the general "How much does it cost?" answer
  };
  social?: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    ideas: string[];
    advice?: { term: string; detail: string }[]; // trade specific advice, keeps the page from being thin
  };
  faq: { question: string; answer: string };
}

export const INDUSTRIES: Industry[] = [
  {
    slug: "water-restoration",
    trade: "Water Restoration",
    who: "restoration companies",
    projects: [byName("Aqua-Pro Restoration")],
    web: {
      title: "Water Restoration Web Design | Restoration Websites",
      description: "Websites for water damage and restoration companies: 24/7 call buttons, service and town pages, built to show up on Google. By Mike Lopez in NJ.",
      h1: "Water restoration web design",
      intro: "When a pipe bursts, people grab their phone and search. Your site has to load fast, show your number right away and make it obvious you can come now.",
      needs: [
        { term: "A call button everywhere", detail: "Your number at the top of every page and a sticky call button on phones. Most of these calls happen in a panic." },
        { term: "A page for each job type", detail: "Water damage, flooded basements, burst pipes, mold, fire and sewage each get their own page, because people search for each one." },
        { term: "Town pages", detail: "Pages for the towns you cover, so you show up when someone searches with their town name." },
        { term: "Proof up front", detail: "Your certifications, Google rating and how fast you respond, right next to the call button." },
        { term: "Insurance help", detail: "Plain answers about working with insurance, since that's the first question most people have." },
      ],
      built: "I built the site for Aqua-Pro Restoration, a water damage restoration company serving Long Island and New York City, with call buttons on every page and pages for the towns they cover.",
    },
    social: {
      title: "Social Media for Restoration Companies",
      description: "Social media posting and automation for water damage and restoration companies. Real job photos, tips and seasonal posts. Mike Lopez, NJ.",
      h1: "Social media for restoration companies",
      intro: "Nobody follows a restoration company for fun. But when they need one, they check your page. It should look active and show real work.",
      ideas: [
        "Before and after photos from real jobs (with the owner's OK)",
        "Winter posts on keeping pipes from freezing",
        "What to do in the first hour after water damage",
        "Your crew and trucks out on a job",
        "Storm warnings with a reminder that you answer 24/7",
        "Plain answers to common insurance questions",
      ],
      advice: [
        { term: "What to photograph", detail: "Equipment set up in a room, a wall opened for drying, the same corner a few days later. Take the wide shot first, then the close one, and keep addresses, mail and family photos out of the frame." },
        { term: "Ask before you post", detail: "A flooded home is a bad day for someone. Get the owner's OK in writing, skip the street name, and wait until the job is finished." },
        { term: "When to post", detail: "Frozen pipe tips before the first cold week, sump pump reminders before heavy rain. Posts like these can be written once and scheduled for the season." },
        { term: "Where to post", detail: "Facebook is where homeowners ask neighbors for a name. LinkedIn is a better fit for property managers, plumbers and insurance agents who send work your way." },
      ],
    },
    faq: {
      question: "Do you build websites for water damage restoration companies?",
      answer: "Yes. I built the site for Aqua-Pro Restoration. I set up call buttons, pages for each type of job and pages for the towns you serve. Call (732) 533-8578.",
    },
  },
  {
    slug: "cleaning-services",
    trade: "Cleaning Services",
    who: "cleaning companies",
    projects: [byName("Diverse Dynamics"), byName("One Source Solutions")],
    web: {
      // Dec 27, 2026: 84 impressions at 58.7 for cleaning, deep cleaning and janitorial wording the page barely used
      title: "Cleaning Company Web Design & Janitorial Websites",
      description: `Web design for cleaning companies: house cleaning, deep cleaning and janitorial. Quote forms, service pages and town pages. From ${priceLabel(starterPrice)}. (732) 533-8578.`,
      h1: "Web design for cleaning companies",
      intro: "People shopping for a cleaning company want to know three things fast: what you clean, where you work and how to get a price. Your site should answer all three in a few seconds. I do web design and web development for house cleaners, deep cleaning services and janitorial companies.",
      needs: [
        { term: "An easy quote form", detail: "Home or business, size, how often, and a phone number. Short enough that people actually fill it out." },
        { term: "Residential and commercial pages", detail: "Separate pages for homes and businesses, because they search differently." },
        { term: "Before and after photos", detail: "Real photos from your jobs do more than any sales line." },
        { term: "Town pages", detail: "The towns you cover named on the site, so locals find you." },
      ],
      built: "I built sites for Diverse Dynamics, a cleaning and property services company, and One Source Solutions, which does exterior cleaning, floor care and janitorial work on Long Island.",
      advice: [
        { term: "House cleaning", detail: "Say what a regular visit covers, room by room, and what costs extra. Tell people whether you bring supplies, whether they need to be home, and how they can cancel or skip a week." },
        { term: "Deep cleaning and move-outs", detail: "Give deep cleaning its own page. It is a bigger job than a weekly visit and people search for it by name. List what is included, like inside the oven, baseboards and grout, so nobody is surprised by the price." },
        { term: "Janitorial and office cleaning", detail: "An office manager is comparing bids. They want to see insurance, after hours work, the kinds of buildings you clean and an easy way to book a walkthrough. A form built for homeowners will not do that job." },
        { term: "Photos and trust", detail: "You are asking for the keys. Show your real crew, say whether you are insured, and link to your Google reviews. Skip the stock photo of a smiling model with a spray bottle." },
        { term: "Already have a site", detail: `You may not need to start over. A redesign starts ${priceLabel(redesignPrice)}, and I keep or redirect your old page addresses so you do not lose what Google already knows about you.` },
      ],
      costAnswer: `A starter site is ${priceLabel(starterPrice)} for up to 5 pages, which is enough for many house cleaners. A business site is ${priceLabel(businessPrice)} for up to 12 pages, with a page for each service and pages for the towns you clean in. ${NEGOTIABLE}`,
    },
    social: {
      title: "Social Media for Cleaning Companies",
      description: "Social media posting and automation for cleaning companies: before and after posts, tips and seasonal reminders. Mike Lopez in Marlboro, NJ.",
      h1: "Social media for cleaning companies",
      intro: "Cleaning is one of the best businesses for social media. Before and after photos are satisfying to look at and they sell the job for you.",
      ideas: [
        "Before and after photos (the most shared posts in this trade)",
        "Quick cleaning tips people can use at home",
        "Spring cleaning and move-out reminders",
        "Your team at work, in uniform",
        "Office cleaning schedules for local businesses",
        "Answers to the questions customers always ask",
      ],
      advice: [
        { term: "How to get a good before and after", detail: "Stand in the same spot, hold the phone at the same height and use the same light for both photos. Ovens, grout, carpets and entry floors show the biggest change." },
        { term: "Keep the customer private", detail: "Ask first, and check the shot for mail, screens, family photos and alarm panels. In offices, look for anything on a desk or whiteboard." },
        { term: "Homes and offices need different posts", detail: "Homeowners respond to tips and transformations. Office managers want to see a steady crew, a clear checklist and work done after hours." },
        { term: "When to post", detail: "Move-out season, the weeks before the holidays and the first warm days of spring are when people think about hiring a cleaner. Schedule those posts ahead." },
      ],
    },
    faq: {
      question: "Do you build websites for cleaning companies?",
      answer: "Yes. I built sites for Diverse Dynamics and One Source Solutions. The One Source site has a page for each service, including janitorial and floor cleaning, pages for the Long Island towns they cover and a free estimate form. Call (732) 533-8578.",
    },
  },
  {
    slug: "window-cleaning",
    trade: "Window Cleaning",
    who: "window cleaning companies",
    projects: [byName("Upgrade Services")],
    web: {
      title: "Window Cleaning Web Design | Websites for Window Cleaners",
      description: "Websites for window cleaning companies: commercial and residential pages, quote forms and town pages that show up on Google. By Mike Lopez in NJ.",
      h1: "Window cleaning web design",
      intro: "Building managers and homeowners both hire window cleaners, but they look for different things. Your site should speak to each one and make getting a quote easy. I handle the web design, the web development and the Google setup.",
      needs: [
        { term: "Commercial and residential pages", detail: "Storefronts and office buildings on one page, homes on another." },
        { term: "Safety and insurance", detail: "Building managers want to see that you're insured and work safely, especially up high." },
        { term: "A quote form", detail: "Type of building, number of floors or windows, and how often. Short and simple." },
        { term: "Photos of real buildings", detail: "Jobs you've done say more than stock photos." },
      ],
      built: "I built the site for Upgrade Services, a commercial window cleaning company in New York City.",
      advice: [
        { term: "Pages worth having", detail: "Storefront windows, office and high-rise work, homes, post construction cleaning and interior glass are different jobs with different buyers. If you do them, give each one a page so people can find the exact thing they searched for." },
        { term: "For building managers", detail: "Say how you reach the glass: ladders, lifts, ropes or water-fed poles. Put your insurance and safety training where they can find it without calling, since they often have to pass it along to someone else." },
        { term: "For homeowners", detail: "Answer the small questions up front. Do you clean screens, tracks and sills? Inside and outside? Does someone have to be home? What happens if it rains?" },
        { term: "Repeat work", detail: "Storefronts need cleaning on a schedule. Let people pick weekly, every two weeks, monthly or seasonal right on the quote form, so the first call is already about steady work." },
        { term: "Add-on services", detail: "If you also do gutters, power washing or solar panels, list them on their own pages. Someone who found you for one may book the other." },
      ],
      costAnswer: `A starter site is ${priceLabel(starterPrice)} for up to 5 pages. A business site is ${priceLabel(businessPrice)} for up to 12 pages, with a page for each service and pages for the towns you serve. If you have a site already, a redesign starts ${priceLabel(redesignPrice)}. ${NEGOTIABLE}`,
    },
    social: {
      title: "Social Media for Window Cleaning Companies",
      description: "Social media posting and automation for window cleaning companies. Job photos, before and afters and seasonal posts. Mike Lopez in Marlboro, NJ.",
      h1: "Social media for window cleaning companies",
      intro: "Window cleaning makes great photos: tall buildings, crews on ropes and lifts, and sparkling glass. Posting them regularly keeps you in front of building managers and homeowners.",
      ideas: [
        "Crews at work on tall buildings (always popular)",
        "Before and after shots of dirty and clean glass",
        "Spring and fall reminders to book a cleaning",
        "Safety gear and training, which builds trust",
        "Storefronts you keep clean around town",
        "Short videos of a squeegee pass",
      ],
      advice: [
        { term: "What films well", detail: "A single squeegee pass, a lift going up, the view from inside as the glass clears. Ten seconds is plenty, and it can run on Instagram, Facebook and TikTok." },
        { term: "Reaching building managers", detail: "They are more likely to see you on LinkedIn than on TikTok. Show the building type, the access method and the safety setup, since that is what they have to sign off on." },
        { term: "Reaching homeowners", detail: "Facebook works well here. Post the finished front of the house, the screens being washed, and a reminder when pollen season ends." },
        { term: "Photos you can use", detail: "Ask the building or homeowner before naming them. If they would rather not be named, post the glass and leave out the address." },
      ],
    },
    faq: {
      question: "Do you build websites for window cleaning companies?",
      answer: "Yes. I built the site for Upgrade Services, a commercial window cleaning company. The site has pages for commercial window cleaning, interior glass and post construction cleaning, plus a free consultation form. Call (732) 533-8578.",
    },
  },
  {
    slug: "painting-contractors",
    trade: "Painting Contractors",
    who: "painting contractors",
    projects: [byName("Gradiant Services")],
    web: {
      title: "Painting Contractor Web Design | Websites for Painters",
      description: "Websites for painting contractors: photo galleries, estimate forms, interior and exterior pages, built to show up on Google. By Mike Lopez in NJ.",
      h1: "Web design for painting contractors",
      intro: "Painting is visual. Your site should be mostly photos of your work, with a clear way to ask for an estimate.",
      needs: [
        { term: "A photo gallery", detail: "Big, clear photos of finished rooms and houses, sorted by interior and exterior." },
        { term: "An estimate form", detail: "Interior or exterior, rooms or square footage, and when they want it done." },
        { term: "Residential and commercial pages", detail: "Homes, offices and stores each get their own page." },
        { term: "Town pages", detail: "The towns you paint in named on the site, so locals find you." },
      ],
      built: "I built the site for Gradiant Services, which restores and maintains metal, stone, wood and building facades, including facade painting.",
    },
    social: {
      title: "Social Media for Painting Contractors",
      description: "Social media posting and automation for painting contractors. Before and after photos, color ideas and job updates. Mike Lopez in Marlboro, NJ.",
      h1: "Social media for painting contractors",
      intro: "A fresh paint job is one of the most satisfying before and afters there is. That's free marketing if you post it.",
      ideas: [
        "Before and after photos of rooms and houses",
        "Popular paint colors this season",
        "Prep work, which shows you do it right",
        "Exterior jobs in local neighborhoods",
        "Quick tips on picking a finish",
        "Your crew at work",
      ],
      advice: [
        { term: "How to shoot a room", detail: "Use daylight, turn off the yellow lamps and shoot from the doorway before and after. Colors look wrong under mixed light, and color is what people are judging." },
        { term: "Show the prep", detail: "Taping, sanding, patching and covered floors. Homeowners worry about mess and shortcuts, so these photos answer the question before they ask it." },
        { term: "Name the color", detail: "Put the paint color, brand and finish in the caption. It is the first thing people ask in the comments." },
        { term: "When to post", detail: "Exterior work in early spring, so you are on their mind when the weather turns. Interior rooms in the fall, before people have family over for the holidays." },
      ],
    },
    faq: {
      question: "Do you build websites for painting contractors?",
      answer: "Yes. I built the site for Gradiant Services, a restoration company that also paints building facades. The site has a photo gallery and a page for each type of work. I can set up an estimate form too. Call (732) 533-8578.",
    },
  },
  {
    slug: "industrial-equipment",
    trade: "Industrial & Equipment Companies",
    who: "industrial and equipment companies",
    projects: [byName("Global BMU")],
    web: {
      title: "Industrial & Equipment Company Web Design",
      description: "Websites for industrial and equipment companies: clear product and service pages, project photos and quote requests. By Mike Lopez in NJ.",
      h1: "Web design for industrial and equipment companies",
      intro: "Buyers in these industries are engineers, building owners and contractors. They want clear information, real project photos and an easy way to ask a question.",
      needs: [
        { term: "Clear product and service pages", detail: "What you sell, install and service, in plain words, with photos." },
        { term: "Project photos", detail: "Real installs and jobs, which matter more than anything you can write." },
        { term: "A quote or contact form", detail: "Simple, with room for project details." },
        { term: "A clean, serious look", detail: "Something that matches the size of the jobs you do." },
      ],
      built: "I built the site for Global BMU, a company that specializes in facade access systems for buildings.",
    },
    faq: {
      question: "Do you build websites for industrial and equipment companies?",
      answer: "Yes. I built the site for Global BMU, a facade access equipment company. Call (732) 533-8578.",
    },
  },
  {
    slug: "food-and-beverage",
    trade: "Food & Beverage Suppliers",
    who: "food and beverage suppliers",
    projects: [byName("Roma Syrups")],
    web: {
      title: "Food & Beverage Supplier Web Design",
      description: "Websites for food and beverage suppliers and distributors: product catalogs, online ordering and service pages. By Mike Lopez in Marlboro, NJ.",
      h1: "Web design for food and beverage suppliers",
      intro: "Bars, restaurants and caterers want to see what you carry, know you can service it, and order without a phone tag game.",
      needs: [
        { term: "A product catalog", detail: "Everything you carry, with photos and easy browsing." },
        { term: "Online ordering", detail: "A cart and checkout for repeat customers, if that fits how you sell." },
        { term: "Service pages", detail: "Installs, repairs and maintenance explained clearly." },
        { term: "A call button", detail: "When a system goes down on a Friday night, they need your number fast." },
      ],
      built: "I built the site for Roma Syrups, which installs and services soda, draft and beverage systems and has an online catalog.",
    },
    social: {
      title: "Social Media for Food & Beverage Businesses",
      description: "Social media posting and automation for food and beverage suppliers, bars and restaurants. New products, behind the scenes and more. Mike Lopez, NJ.",
      h1: "Social media for food and beverage businesses",
      intro: "Food and drinks are made for social media. Good photos of products and the places that use them keep you top of mind.",
      ideas: [
        "New products and seasonal flavors",
        "Behind the scenes at installs and deliveries",
        "Local bars and restaurants you work with (with permission)",
        "Drink recipes using your products",
        "Holiday and summer specials",
        "Short videos of a fresh pour",
      ],
    },
    faq: {
      question: "Do you build websites for food and beverage suppliers?",
      answer: "Yes. I built the site for Roma Syrups, including an online catalog. Call (732) 533-8578.",
    },
  },
  {
    slug: "online-stores",
    trade: "Online Stores",
    who: "online stores",
    projects: [byName("Modern Sober"), byName("Roma Syrups")],
    web: {
      // Dec 22, 2026: "ecommerce website design nj" had 70 impressions at position 64 and the page never used those words
      title: "Ecommerce Website Design in NJ | Shopify Online Stores",
      description: `Ecommerce website design for small New Jersey businesses. Shopify stores ${priceLabel(storePrice)}, with products, payments and shipping set up. (732) 533-8578.`,
      h1: "Ecommerce website design in New Jersey",
      intro: "An online store has one job: make it easy to find a product and buy it. I design and set up online stores for small New Jersey businesses, with clean product pages, a simple checkout and fast load times on phones.",
      needs: [
        { term: "Built on Shopify (usually)", detail: "Payments, shipping and taxes handled for you, and easy for you to update." },
        { term: "Product pages that sell", detail: "Good photos, clear descriptions and the price where people expect it." },
        { term: "A simple checkout", detail: "As few steps as possible, so people don't give up halfway." },
        { term: "Found on Google", detail: "Product and collection pages set up so people can find them in search." },
      ],
      built: "I built online stores for Modern Sober, a non-alcoholic lifestyle brand, and Roma Syrups.",
      advice: [
        { term: "What's included", detail: `${storePrice.includes.join(". ")}. Stores start ${priceLabel(storePrice)}. ${NEGOTIABLE}` },
        { term: "What you pay Shopify", detail: "Shopify charges its own monthly plan plus a payment processing fee on each sale. You pay them directly and the account is in your name, so the store is yours." },
        { term: "What to have ready", detail: "A list of products with prices, sizes or options, a few good photos of each one, rough shipping weights, and your return policy. If some of that is missing, we can start with your best sellers and add the rest later." },
        { term: "Selling locally too", detail: "If you have a shop or a counter in New Jersey, the store can offer local pickup next to shipping, so nearby customers can order online and come get it." },
        { term: "Already have a store", detail: "You may not need a new one. If the store you have is slow, hard to use on a phone or confusing at checkout, I can often fix or redesign it instead of starting over." },
      ],
      costAnswer: `Online stores start ${priceLabel(storePrice)}. That covers up to 25 products loaded, with payments, shipping and taxes set up. If you have more products than that, tell me how many and I'll put the price in writing before we start. ${NEGOTIABLE}`,
    },
    social: {
      title: "Social Media for Online Stores",
      description: "Social media posting and automation for small online stores and brands: product posts, launches and customer photos. Mike Lopez in Marlboro, NJ.",
      h1: "Social media for online stores",
      intro: "For an online store, social media is the shop window. Steady posts about products and the people who use them bring people back to buy.",
      ideas: [
        "New product drops and restocks",
        "Customer photos (with permission)",
        "Short videos showing a product in use",
        "Behind the scenes of packing orders",
        "Sales and holiday promotions",
        "The story behind the brand",
      ],
    },
    faq: {
      question: "Do you build online stores?",
      answer: "Yes. I built online stores for Modern Sober and Roma Syrups, usually on Shopify. Call (732) 533-8578.",
    },
  },
];

export const getIndustry = (slug: string) => INDUSTRIES.find((i) => i.slug === slug);
export const SOCIAL_INDUSTRIES = INDUSTRIES.filter((i) => i.social);
