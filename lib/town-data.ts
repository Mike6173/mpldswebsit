// Town pages: /locations/<slug>. One page per town, each with its own local copy.
// Small neighbors go in `includes` (no thin doorway pages). Keep facts general and true:
// roads, county, well-known places. No statistics, client counts, prices or promises.
// Every town needs at least two sentences of its own true local detail.

export interface TownData {
  slug: string;
  name: string;
  county: string;
  includes?: string[];
  intro: string[];
  fit?: string; // what kinds of businesses are here, used in "Good fit for"
  notes?: { term: string; detail: string }[];
  nearby?: string[]; // slugs of other town pages (defaults to same-county towns)
  faq?: { question: string; answer: string };
  seoTitle?: string; // set from Search Console wording later, under 60 characters
  seoDescription?: string;
}

const MON = "Monmouth County";
const MID = "Middlesex County";
const OCE = "Ocean County";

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
      { term: "Local search", detail: "Your town name on the right pages and help getting on Google Maps, so people in Marlboro and Morganville find you." },
    ],
    nearby: ["manalapan-nj", "holmdel-nj", "colts-neck-nj", "freehold-nj", "matawan-nj", "old-bridge-nj"],
    faq: {
      question: "Is there a web designer in Marlboro, NJ?",
      answer: "Yes. MPL Digital Services is run by Mike Lopez out of Marlboro. I build websites, online stores and apps, handle social media, and help businesses set up AI and automation. Call (732) 533-8578.",
    },
    seoTitle: "Web Design in Marlboro, NJ | Websites, Apps & SEO",
    seoDescription:
      "Local web design in Marlboro, NJ by Mike Lopez. Websites, stores, apps, SEO and social media for Marlboro and Morganville businesses. Call (732) 533-8578.",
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
    // Dec 26, 2026: this page has plenty of links but Google still has not indexed it, so it got
    // more of its own local detail and the freelance designer wording people use nearby.
    slug: "freehold-nj",
    name: "Freehold",
    county: MON,
    intro: [
      "Freehold covers two towns: Freehold Borough, the Monmouth County seat with its downtown Main Street, and Freehold Township around it, home to Freehold Raceway Mall and busy Route 9.",
      "The two need different websites. Downtown on Main Street, people are deciding where to eat or shop right now, so the site should open with hours, a menu or products, parking and a map. Being the county seat also means law offices and other professionals near the courthouse, who need a site that explains what they handle and makes it easy to book a call.",
      "Out in the township, along Route 9, Route 33 and Route 537, it's more contractors, medical offices and home services. Those sites need to get calls: a phone number you can tap, a page for each service, and the towns you cover written out.",
      "One thing trips up a lot of Freehold businesses. The borough and the township are separate towns with the same name, so say which one you're in, and use the same address on your website and your Google Business Profile.",
      "I'm a freelance web designer one town over in Marlboro, a short drive down Route 9 or Route 79. You talk to the person building your site, my prices are public, and every plan is up for negotiation. Call (732) 533-8578.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Freehold is a short drive south of Marlboro." },
      { term: "Downtown businesses", detail: "Clean sites with hours, menus or products, directions and a way to order or book." },
      { term: "Service businesses", detail: "Call buttons on every page, a quote form and pages for the towns you serve." },
      { term: "Offices", detail: "Plain English pages for each thing you handle, and a simple way to ask for an appointment." },
    ],
    nearby: ["manalapan-nj", "marlboro-nj", "colts-neck-nj"],
    faq: {
      question: "Do you work with businesses in Freehold Borough and Freehold Township?",
      answer: "Yes, both. I'm based in Marlboro, next door. Call (732) 533-8578 or fill out the quote form for a free quote.",
    },
    seoTitle: "Web Design in Freehold, NJ | Freelance Designer",
    seoDescription:
      "Freelance web design for Freehold Borough and Freehold Township businesses by Mike Lopez, next door in Marlboro. Public prices. Call (732) 533-8578.",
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
    // Dec 23, 2026: "web design old bridge" (16 impressions at 18) and "old bridge seo" (11 at 20)
    // land here, so the page says what Mike does for SEO and names more of the township.
    slug: "old-bridge-nj",
    name: "Old Bridge",
    county: MID,
    includes: ["Laurence Harbor", "Cheesequake"],
    intro: [
      "Old Bridge is just over the county line in Middlesex County, right next to Marlboro. It's a big township that runs from Route 9 and Route 18 up to Laurence Harbor on Raritan Bay, with Route 516 crossing the middle and part of Cheesequake State Park on its east side.",
      "Busy road, lots of competition. A site that loads fast on a phone, shows exactly what you do and puts your phone number front and center is what gets the call.",
      "SEO for an Old Bridge business starts with simple things: a page for each main service, your town and the sections you cover written out in plain words, and a Google Business Profile with the same name and phone number as your site. Every website I build includes that basic setup.",
      "Already have a site that nobody finds? Call (732) 533-8578 and tell me the address. I'll look at it and tell you whether it needs a few fixes or a redesign. My prices are public on the pricing page, and every plan is up for negotiation.",
    ],
    notes: [
      { term: "Meeting in person", detail: "Yes. Old Bridge borders Marlboro." },
      { term: "Good fit for", detail: "Shops and service businesses on Route 9, Route 18 and Route 516, and contractors who serve the area." },
      { term: "Fixing an old site", detail: "Slow or outdated site? I can often fix it up instead of starting over." },
    ],
    nearby: ["marlboro-nj", "manalapan-nj", "matawan-nj"],
    faq: {
      question: "Do you do SEO for Old Bridge businesses, or just web design?",
      answer: "Both. Basic SEO comes with every website I build, and I can also work on a site you already have. Old Bridge is next to Marlboro, where I'm based. Call (732) 533-8578 for a free quote.",
    },
    seoTitle: "Web Design and SEO in Old Bridge, NJ",
    seoDescription:
      "Web design and local SEO for Old Bridge, Laurence Harbor and Cheesequake businesses by Mike Lopez, next door in Marlboro. Call (732) 533-8578.",
  },
];

export const getTown = (slug: string) => TOWNS.find((t) => t.slug === slug);

// Shorter town entries: two sentences of real local detail plus the kinds of businesses there.
function town(slug: string, name: string, county: string, a: string, b: string, fit: string, includes?: string[]): TownData {
  return { slug, name, county, intro: [a, b], fit, includes };
}

TOWNS.push(
  // ---------------- Monmouth County ----------------
  town("middletown-nj", "Middletown", MON,
    "Middletown is one of the biggest towns in Monmouth County, with Route 35 and the Garden State Parkway running through it and sections like Lincroft, Leonardo, Belford and Port Monmouth.",
    "With that many neighborhoods, people here tend to search with their section or town name. A site that names where you work helps them find you.",
    "Home service businesses, contractors, shops along Route 35 and professional offices", ["Lincroft", "Leonardo", "Belford"]),
  town("red-bank-nj", "Red Bank", MON,
    "Red Bank sits on the Navesink River, with a busy downtown on Broad Street and Monmouth Street and the Count Basie Center for the Arts.",
    "Downtown shops, restaurants and salons here need a site that shows hours, a menu or services, and makes booking easy from a phone.",
    "Restaurants, boutiques, salons, galleries and professional offices"),
  town("hazlet-nj", "Hazlet", MON,
    "Hazlet runs along Route 35 and Route 36 and has its own train station on the North Jersey Coast Line.",
    "Plenty of local shops and service businesses here compete with chains on the highway. A fast site with your town name on it gives you a fair shot.",
    "Shops and service businesses along Route 35 and Route 36, and contractors"),
  town("keyport-nj", "Keyport", MON,
    "Keyport is a small borough on Raritan Bay with a waterfront and a walkable downtown.",
    "Small downtown businesses here do best with a simple site that shows what they offer, their hours and how to find them.",
    "Restaurants, shops and small service businesses"),
  town("howell-nj", "Howell", MON,
    "Howell is a large township with Route 9 and Interstate 195 running through it and a lot of home-based and service businesses.",
    "Contractors and home service companies here cover a lot of ground. Your site should list the towns you serve and make calling you easy.",
    "Contractors, landscapers, home service businesses and shops on Route 9"),
  town("wall-nj", "Wall Township", MON,
    "Wall Township is home to Allaire State Park and sits between the shore towns and the highways, with Route 34, Route 35 and Route 138.",
    "Lots of trades and small businesses are based here and work across the shore. A site that names the towns you cover helps them find you.",
    "Contractors, home service businesses, shops and offices"),
  town("long-branch-nj", "Long Branch", MON,
    "Long Branch is an oceanfront city with Pier Village on the boardwalk and a mix of year-round and summer businesses.",
    "Shore businesses here need to look good on a phone and show hours, menus or bookings clearly, especially in summer.",
    "Restaurants, shops, salons, rentals and service businesses"),
  town("asbury-park-nj", "Asbury Park", MON,
    "Asbury Park is known for its boardwalk, Convention Hall, the Stone Pony and the shops and restaurants on Cookman Avenue.",
    "Businesses here have a strong local style. Your site and social media should match it and make it easy to find you.",
    "Restaurants, bars, shops, studios, music and event businesses"),
  town("ocean-township-nj", "Ocean Township", MON,
    "Ocean Township includes Oakhurst and Wanamassa and sits right next to Asbury Park and Long Branch.",
    "Local service businesses and offices here should name the sections and nearby towns they serve, so people searching locally find them.",
    "Home service businesses, offices, medical practices and shops", ["Oakhurst", "Wanamassa"]),
  town("tinton-falls-nj", "Tinton Falls", MON,
    "Tinton Falls sits along the Garden State Parkway and has a lot of office parks and small businesses.",
    "Offices and professional firms here usually need a clean site that explains what they do in plain English and makes it easy to book a call.",
    "Professional offices, medical practices and service businesses"),
  town("eatontown-nj", "Eatontown", MON,
    "Eatontown sits where Route 35 and Route 36 meet and is home to Monmouth Mall.",
    "Shops and service businesses here compete with big chains nearby. A fast local site with your town on it helps you stand out.",
    "Retail shops, restaurants, auto businesses and service companies"),
  town("rumson-nj", "Rumson", MON,
    "Rumson is a borough between the Navesink and Shrewsbury rivers, known for its large homes and quiet streets.",
    "Businesses that serve Rumson homes, like contractors, landscapers and designers, need a polished site with real photos of their work.",
    "Contractors, landscapers, designers and home service businesses"),
  town("little-silver-nj", "Little Silver", MON,
    "Little Silver is a small borough with its own stop on the North Jersey Coast Line, between Red Bank and Long Branch.",
    "Small local businesses here benefit from a simple site and a Google Business Profile that match, so neighbors can find them.",
    "Shops, home service businesses and small offices"),
  town("shrewsbury-nj", "Shrewsbury", MON,
    "Shrewsbury runs along Route 35 and is home to The Grove at Shrewsbury and plenty of local shops and offices.",
    "Shops and offices here need a site that looks sharp, loads fast on a phone and makes it easy to stop in or call.",
    "Retail shops, restaurants, salons and professional offices"),
  town("neptune-nj", "Neptune", MON,
    "Neptune Township includes Ocean Grove and is home to Jersey Shore University Medical Center.",
    "Service businesses, shops and medical offices here should name Neptune and Ocean Grove clearly so locals find them.",
    "Medical and wellness practices, shops, restaurants and home service businesses", ["Ocean Grove"]),
  town("belmar-nj", "Belmar", MON,
    "Belmar is a shore town on the Shark River with a boardwalk and a busy summer season.",
    "Restaurants, shops and rentals here need a mobile-friendly site with hours, menus and bookings that are easy to find.",
    "Restaurants, bars, shops, rentals and surf and beach businesses"),
  {
    // Dec 16, 2026: searches were "web development manasquan nj" and "wordpress manasquan nj",
    // so the page got that wording.
    slug: "manasquan-nj",
    name: "Manasquan",
    county: MON,
    intro: [
      "Manasquan is a shore borough on the Manasquan Inlet with a small downtown and beaches.",
      "Local businesses here do well with a simple, fast site and social media that shows off the shore.",
      "Web development here does not have to mean starting over. If your site is already on WordPress, I can often fix it up or redesign it there. I also build on Shopify, Squarespace, Wix or custom code, whichever suits the business. Call (732) 533-8578 and tell me what you have now.",
    ],
    fit: "Restaurants, shops, fishing and charter businesses, and home services",
    seoTitle: "Web Design and WordPress Help in Manasquan, NJ",
  },
  {
    // Dec 17, 2026: "web design company spring lake nj", "web development spring lake" and several
    // Spring Lake Heights searches show this page at 35 to 45, so both towns are named here.
    slug: "spring-lake-nj",
    name: "Spring Lake",
    county: MON,
    includes: ["Spring Lake Heights"],
    intro: [
      "Spring Lake is a quiet shore borough known for its long boardwalk, its lake and its historic homes, with shops along Third Avenue and a train station on the North Jersey Coast Line. Spring Lake Heights sits just inland, along Route 71.",
      "Inns, shops and home service businesses here need a clean, classy site with real photos. Summer visitors look you up on a phone, so hours, directions and a number to tap should be easy to find.",
      "If you are looking for a web design company in Spring Lake, you would be working with one person. I do the design, the web development and the basic search setup (SEO) myself, on WordPress, Shopify, Squarespace, Wix or custom code.",
      "Prices are public on the pricing page and every plan is up for negotiation. Call (732) 533-8578 and tell me about your business.",
    ],
    fit: "Inns, boutiques, restaurants, contractors and home service businesses",
    seoTitle: "Web Design & Development in Spring Lake, NJ",
    seoDescription:
      "Web design, web development and SEO for Spring Lake and Spring Lake Heights, NJ businesses by Mike Lopez in Marlboro. Call (732) 533-8578.",
  },
  town("millstone-nj", "Millstone Township", MON,
    "Millstone Township is a rural township in western Monmouth County with farms, horse properties and wide-open land.",
    "Farms and local businesses here often run on word of mouth. A simple site with hours, photos and a way to reach you helps new customers find you.",
    "Farms, farm stands, equestrian businesses, landscapers and contractors"),
  town("fair-haven-nj", "Fair Haven", MON,
    "Fair Haven is a small borough on the Navesink River, next to Red Bank and Rumson.",
    "Local shops and service businesses here benefit from a clean site and a Google Business Profile so neighbors can find them.",
    "Shops, restaurants, contractors and home service businesses"),
  town("atlantic-highlands-nj", "Atlantic Highlands", MON,
    "Atlantic Highlands has a harbor on Sandy Hook Bay with the SeaStreak ferry to Manhattan and a small downtown on First Avenue.",
    "Restaurants, shops and marine businesses here need a site that works on a phone and shows hours and directions clearly.",
    "Restaurants, shops, marinas and marine services, and home service businesses"),
  // ---------------- Middlesex County ----------------
  town("east-brunswick-nj", "East Brunswick", MID,
    "East Brunswick sits along Route 18 and the New Jersey Turnpike and is home to Brunswick Square mall.",
    "The Route 18 corridor is full of shops, offices and service businesses competing for the same searches. A fast local site helps you stand out.",
    "Shops, restaurants, medical offices and service businesses on Route 18"),
  town("sayreville-nj", "Sayreville", MID,
    "Sayreville sits on the Raritan River near the Garden State Parkway and Route 9, and is home to the Starland Ballroom.",
    "Contractors and local businesses here cover a lot of nearby towns. Your site should say which ones.",
    "Contractors, home service businesses, shops and restaurants", ["Parlin"]),
  town("south-amboy-nj", "South Amboy", MID,
    "South Amboy is a small city on Raritan Bay with its own NJ Transit station.",
    "Small businesses here do best with a simple site and a Google listing that match, so locals and commuters can find them.",
    "Shops, restaurants and home service businesses"),
  {
    // Dec 11, 2026: SEO searches ("seo company monroe township nj" and others, positions 10 to 15)
    // land on this page, so it says what Mike does for SEO.
    slug: "monroe-township-nj",
    name: "Monroe Township",
    county: MID,
    intro: [
      "Monroe Township is in southern Middlesex County, next to Jamesburg, with Route 33, Applegarth Road and Turnpike Exit 8A, large active adult communities like Rossmoor, Clearbrook and Concordia, and a growing number of local businesses.",
      "Businesses serving Monroe residents need a site that's easy to read, easy to call from and clear about what they do. Bigger text, plain page names and a phone number you can tap go a long way.",
      "Every website I build includes basic search engine optimization (SEO): page titles and descriptions that say what you do and where, a sitemap sent to Google, and a Google Business Profile that matches your site. If you already have a site and just want it to show up better locally, call (732) 533-8578 and we can start there.",
    ],
    fit: "Home service businesses, medical and wellness practices, consultants and shops",
    seoTitle: "Web Design and SEO in Monroe Township, NJ",
    seoDescription:
      "Websites and local SEO for Monroe Township, NJ businesses by Mike Lopez in Marlboro. Public prices, open to negotiation. Call (732) 533-8578.",
  },
  {
    // Dec 17, 2026: "website design edison", "mobile website design edison nj" and "web development
    // edison nj" show this page at 23 to 50, so it uses that wording and more local detail.
    slug: "edison-nj",
    name: "Edison",
    county: MID,
    intro: [
      "Edison is home to Menlo Park, where Thomas Edison had his lab, and Menlo Park Mall, with Route 1, Route 27 and I-287 running through it. Raritan Center, Middlesex College and the Edison train station are all in the township too.",
      "It's a big, busy market, from the restaurants and shops near Oak Tree Road to the offices and warehouses around Raritan Center. A small business here needs its own page for each main service and a clear list of the towns it covers.",
      "Website design for an Edison business should start with the phone. I build every site to work on a mobile screen first: text you can read without zooming, a menu that opens with a thumb and a phone number you can tap to call.",
      "I do the design and the web development myself, on WordPress, Shopify, Squarespace, Wix, Webflow or custom code. Prices are public on the pricing page and every plan is up for negotiation. Call (732) 533-8578.",
    ],
    fit: "Restaurants, shops, offices, medical practices and service businesses",
    seoTitle: "Website Design & Development in Edison, NJ",
    seoDescription:
      "Mobile friendly website design and web development for Edison, NJ small businesses by Mike Lopez in Marlboro. Public prices. Call (732) 533-8578.",
  },
  {
    // Dec 6, 2026: "affordable web design new brunswick nj" (8 impressions at 18) lands on this
    // page, so it got its own affordable wording, like Point Pleasant on Dec 5.
    slug: "new-brunswick-nj",
    name: "New Brunswick",
    county: MID,
    intro: [
      "New Brunswick is the Middlesex County seat, on the Raritan River, with Rutgers University, Robert Wood Johnson University Hospital and a downtown built around the State Theatre and George Street Playhouse. Route 18, Route 27 and the train station on the Northeast Corridor line bring people in every day.",
      "Restaurants, bars and shops here serve students, hospital staff, commuters and theater crowds, and the student crowd turns over every year. A fast mobile site with your hours, menu and a tap to call button keeps new customers finding you.",
      "If you are watching your budget, you don't need a big agency. I build affordable websites for small businesses, my prices are public on the pricing page, and every plan is up for negotiation. Call (732) 533-8578 and tell me what you need.",
    ],
    fit: "Restaurants, bars, shops, studios and professional offices",
    seoTitle: "Affordable Web Design in New Brunswick, NJ",
    seoDescription:
      "Affordable websites for New Brunswick small businesses by Mike Lopez in Marlboro. Public prices, open to negotiation. Call (732) 533-8578.",
  },
  {
    // Dec 26, 2026: "web design woodbridge nj" (107 impressions over 28 days) is the biggest search
    // here, then "web designer", "website redesign", "colonia" and "seo", so the page covers each one.
    slug: "woodbridge-nj",
    name: "Woodbridge",
    county: MID,
    includes: ["Iselin", "Colonia", "Fords"],
    intro: [
      "Woodbridge is a large township with Woodbridge Center mall, Metropark station and the Oak Tree Road shops in Iselin, plus Colonia, Fords, Avenel and Port Reading, with Route 1 and 9, the Turnpike and the Parkway all nearby.",
      "Web design for a Woodbridge business starts with the section of town you work in. People in Colonia or Iselin often search for their own section, not the whole township, so your site should name the places you really cover. That goes for a shop on Main Street and for a contractor who drives to all of them.",
      "Already have a website? A redesign is often the better buy. I keep the pages and words that work, make it fast and easy to use on a phone, and forward old page addresses to the new ones so Google can follow you to the new site.",
      "Local SEO is part of the job, not an add-on. Every website I build comes with clear page titles, a page for each main service, a sitemap sent to Google and help matching your Google Business Profile to the site.",
      "If you are looking for a website designer in Woodbridge, you deal with me directly, not an account manager. My prices are public on the pricing page and every plan is up for negotiation. Call (732) 533-8578.",
    ],
    fit: "Shops, restaurants, auto businesses, offices and service businesses",
    faq: {
      question: "Can you redesign the website I already have for my Woodbridge business?",
      answer: "Yes. Send me the address and I'll tell you whether it needs a few fixes or a full redesign. I work with businesses in Woodbridge, Iselin, Colonia and Fords. Call (732) 533-8578 for a free quote.",
    },
    seoTitle: "Web Design in Woodbridge, NJ | Website Designer",
    seoDescription:
      "Web design, redesign and local SEO for small businesses in Woodbridge, Iselin, Colonia and Fords, NJ. Public prices. Call Mike at (732) 533-8578.",
  },
  town("spotswood-nj", "Spotswood", MID,
    "Spotswood is a small borough between East Brunswick and Monroe Township.",
    "Small local businesses here do well with a simple, clear site and a matching Google listing.",
    "Shops, home service businesses and small offices"),
  // ---------------- Ocean County ----------------
  town("jackson-nj", "Jackson", OCE,
    "Jackson is a large township in Ocean County, home to Six Flags Great Adventure.",
    "Contractors and home service businesses here cover a lot of ground. Your site should list the towns you serve and make calling easy.",
    "Contractors, landscapers, home service businesses and shops"),
  town("lakewood-nj", "Lakewood", OCE,
    "Lakewood is a busy township along Route 9, home to ShoreTown Ballpark and a lot of local businesses.",
    "It's a competitive market. A fast site, clear service pages and your town name on the page help you get found.",
    "Shops, contractors, offices and service businesses"),
  {
    // Dec 23, 2026: "toms river seo", "web design toms river nj" and "web development toms river"
    // (about 80 impressions over 28 days, positions 27 to 40) land here, so it uses that wording.
    slug: "toms-river-nj",
    name: "Toms River",
    county: OCE,
    includes: ["Silverton", "Gilford Park", "Ortley Beach"],
    intro: [
      "Toms River is the Ocean County seat, with Route 37, Route 9 and the Garden State Parkway running through it, a downtown on Washington Street along the river, and sections like Silverton and Gilford Park, plus Ortley Beach over on the barrier island.",
      "Lots of service businesses here compete for the same searches, from the shops near the Ocean County Mall to contractors working across the township. Web design in Toms River has to do two jobs: look good on a phone, and make it clear in a few seconds what you do and how to call you.",
      "SEO is the other half. People search for a service plus a place, so a contractor who works in Silverton and Ortley Beach should say so on the site, not just \"serving Ocean County\". Every website I build includes basic SEO: clear page titles, a page for each main service, a sitemap sent to Google and help matching your Google Business Profile to the site.",
      "Shore businesses also have a season. If most of your calls come between Memorial Day and Labor Day, the best time to build or fix the site is winter, so Google has time to find it before the rush.",
      "You work with me directly, not an account manager. I do the design and the web development myself, on WordPress, Shopify, Squarespace, Wix, Webflow or custom code. Call (732) 533-8578 and tell me what you need.",
    ],
    fit: "Contractors, home service businesses, shops, restaurants and offices",
    faq: {
      question: "Do you do SEO for businesses in Toms River?",
      answer: "Yes. Basic SEO comes with every website I build, and I can also work on a site you already have, so it says clearly what you do and which parts of Toms River you cover. Call (732) 533-8578 for a free quote.",
    },
    seoTitle: "Web Design and SEO in Toms River, NJ",
    seoDescription:
      "Web design, web development and SEO for Toms River, NJ small businesses by Mike Lopez in Marlboro. Public prices. Call (732) 533-8578.",
  },
  town("brick-nj", "Brick", OCE,
    "Brick sits on Barnegat Bay and the Metedeconk River, with Route 70 and Route 88 running through it.",
    "Shore and home service businesses here need a site that works on a phone and names the towns they cover.",
    "Marinas, contractors, home service businesses, shops and restaurants"),
  {
    // Dec 5, 2026: "affordable web design point pleasant nj" (15 impressions) was landing on
    // /services/affordable-website-design instead of this page, so it got its own wording.
    slug: "point-pleasant-nj",
    name: "Point Pleasant",
    county: OCE,
    includes: ["Point Pleasant Beach"],
    intro: [
      "Point Pleasant and Point Pleasant Beach sit on the Manasquan Inlet, with Jenkinson's Boardwalk on the beach side, the Manasquan River to the north and the Point Pleasant Canal running down to Barnegat Bay. Route 88 and Route 35 carry most of the traffic in and out.",
      "Shore businesses here get a summer rush and a quiet winter. A fast mobile site with your hours, menu, rentals or bookings helps you catch the busy months, and a page that says Point Pleasant and Point Pleasant Beach helps the year round crowd find you too.",
      "If you are watching your budget, you don't need a big agency. I build affordable websites for small businesses, my prices are public on the pricing page, and every plan is up for negotiation. Call (732) 533-8578 and tell me what you need.",
    ],
    fit: "Restaurants, shops, rentals, marinas, fishing charters and home service businesses",
    seoTitle: "Affordable Web Design in Point Pleasant, NJ",
    seoDescription:
      "Affordable websites for Point Pleasant and Point Pleasant Beach businesses by Mike Lopez in Marlboro. Public prices, open to negotiation. Call (732) 533-8578.",
  },
);

export interface County {
  slug: string;
  name: string;
  intro: string;
  /** Page title without " | MPLDS" (keep it 52 characters or less) */
  seoTitle?: string;
  /** Plain paragraphs shown under the town list */
  body?: string[];
}

export const COUNTIES: County[] = [
  {
    slug: "monmouth-county-nj",
    name: MON,
    seoTitle: "Web Design & Development in Monmouth County, NJ",
    intro: "I live in Marlboro, so Monmouth County is home. I meet with businesses in person all over the county, from the shore towns to the western farms.",
    body: [
      "MPL Digital Services is me, Mike Lopez. I do website design and web development for small businesses across Monmouth County: contractors, home service companies, shops, restaurants and professional offices. You talk to the person who builds your site, not a sales rep.",
      "I build on whatever fits the business: WordPress, Shopify, Squarespace, Wix, Webflow or custom code. Every site is set up so it loads fast on a phone, puts your phone number where people can tap it, and names the Monmouth County towns you actually work in, so the people searching nearby can find you.",
      "Because I'm in Marlboro, most of the county is a short drive up or down Route 9, Route 34 or the Parkway. If you'd rather meet in person, I'm happy to come to you. If you'd rather do it all by phone and email, that works too.",
    ],
  },
  {
    slug: "middlesex-county-nj",
    name: MID,
    seoTitle: "Website Design & Development in Middlesex County, NJ",
    intro: "Middlesex County is right over the line from Marlboro. Old Bridge, Sayreville, East Brunswick and the rest are an easy drive to meet in person.",
    body: [
      "MPL Digital Services is me, Mike Lopez. I do website design and web development for small businesses in Middlesex County, from local shops and restaurants to contractors and service companies. You deal with one person from the first call to launch day.",
      "I build on WordPress, Shopify, Squarespace, Wix, Webflow or custom code, whichever fits. Every site is built to work well on a phone, make calling you easy, and name the towns you serve so nearby customers find you on Google.",
      "Website design in Middlesex County starts with a short phone call about what you sell, which towns you work in and what your current site is missing. From Marlboro it is a quick drive up Route 9 or Route 18 if you would rather sit down together.",
    ],
  },
  {
    slug: "ocean-county-nj",
    name: OCE,
    seoTitle: "Web Design & Development in Ocean County, NJ",
    intro: "Ocean County is a drive south from Marlboro. I work with shore businesses and contractors from Jackson and Lakewood down to Toms River and Brick.",
    body: [
      "MPL Digital Services is me, Mike Lopez. I do website design and web development for small businesses in Ocean County: contractors, home service companies, shops and seasonal shore businesses. You talk to the person who builds your site.",
      "I build on WordPress, Shopify, Squarespace, Wix, Webflow or custom code. Every site is set up to load fast on a phone, make calling you one tap, and name the Ocean County towns you work in so local customers can find you.",
    ],
  },
];

export const getCounty = (slug: string) => COUNTIES.find((c) => c.slug === slug);
export const countyOf = (t: TownData) => COUNTIES.find((c) => c.name === t.county)!;
export const townsIn = (countyName: string) => TOWNS.filter((t) => t.county === countyName);

/** Fill in the parts shorter town entries leave out. */
// Default "nearby" links: the 3 towns before and the 3 after this one in its county list
// (the lists run roughly town by town along the map). Wrapping around means every town
// page gets linked from other town pages, not just the first few in the list.
function neighborsInList(t: TownData): string[] {
  const list = townsIn(t.county);
  const i = list.findIndex((x) => x.slug === t.slug);
  const n = list.length;
  const picks: string[] = [];
  for (const d of [-3, -2, -1, 1, 2, 3]) {
    if (n <= 1) break;
    const slug = list[(((i + d) % n) + n) % n].slug;
    if (slug !== t.slug && !picks.includes(slug)) picks.push(slug);
  }
  return picks;
}

export function townDetails(t: TownData) {
  const notes = t.notes ?? [
    { term: "Meeting in person", detail: `Yes. ${t.name} is a drive from Marlboro, where I'm based. We can also do everything by phone and email.` },
    { term: "Good fit for", detail: `${t.fit ?? "Local businesses"}.` },
    { term: "Getting found", detail: `Your site names ${t.name}${t.includes?.length ? `, ${t.includes.join(", ")}` : ""} and the towns around it, and your Google listing matches, so people searching nearby find you.` },
  ];
  const faq = t.faq ?? {
    question: `Do you build websites for ${t.name} businesses?`,
    answer: `Yes. I'm Mike Lopez, based in Marlboro, and I work with businesses in ${t.name} and around ${t.county}. Websites, social media and AI help. Call (732) 533-8578.`,
  };
  const nearby = (t.nearby ?? neighborsInList(t))
    .map(getTown)
    .filter((x): x is TownData => x !== undefined);
  return { notes, faq, nearby };
}
