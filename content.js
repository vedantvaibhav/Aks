/* Imagined by Akshaan: site copy. Words only; layout lives elsewhere.
   The home page keeps the site's original pieces (ring, reel wall, dial, brand train, chapter carousel,
   showreel, cards, closing). Their order and words follow Akshaan's unified wireframe (V21), including every line Cue says.
   Open questions before publishing (facts, permissions, figures) are kept in the private media register, not here. */
window.CONTENT = {
  person: {
    name: "Akshaan Kumar",
    short: "Akshaan",
    email: "akshaancreative@gmail.com",
    linkedin: "https://www.linkedin.com/in/akshaancreatiwe/",
    location: "HSR, Bangalore",
    domain: "imaginedbyakshaan.com",
    cv: "assets/Akshaan_CV.pdf"
  },

  meta: {
    title: "Imagined by Akshaan | Akshaan Kumar, creative scientist",
    description: "A creative scientist working where storytelling, technology, business and human creativity meet. 8+ years across films, creative businesses and AI. Senior Creative Lead at ShopOS, Bengaluru."
  },

  // the menu, in the wireframe's order
  nav: [
    { label: "Home", href: "index.html#top" },
    { label: "Films", href: "films.html" },
    { label: "Case Studies", href: "case-studies.html" },
    { label: "Career", href: "index.html#career" },
    { label: "About", href: "index.html#about" },
    { label: "CV ↓", cv: true }
  ],

  // the small asides that show when a link is hovered
  tips: {
    cv: "Eight years of following his curiosity. Now available in PDF.",
    cases: "Restraint was never his strongest creative discipline.",
    lab: "Good ideas are more fun with good company.",
    contact: "Civilisation has advanced considerably through conversation. Worth a try."
  },

  // Cue is the wireframe's narrator. These are its only lines: one per section, each about that section.
  buddy: {
    // Cue's hello, said once a visit from the middle of the page before it goes to its seat.
    // Someone who has been here before hears `lines.heroBack` instead.
    intro: ["Hey, I'm Cue.", "This is Akshaan. A creative scientist, among other things."],
    lines: {
      hero: "Hi. I'm Cue. Akshaan made a portfolio. I seem to have become part of the cast.",
      heroBack: "Oh, you're back! Either you liked it or forgot something. Both are acceptable.",
      shopos: "Every renaissance begins with a new way of seeing the world. At ShopOS, he's helping build the next one for e-commerce.",
      brands: "He insisted this wasn't showing off. Then asked me to make the logos bigger.",
      films: "He spent eight years learning how to tell stories visually. Then wrote an entire website about it.",
      cases: "Behind every beautiful frame is a business problem. And usually someone asking for another revision.",
      education: "Somewhere between a raga and a gearbox, he got very particular about timing.",
      lab: "The trouble with knowing a little about many things is discovering how little you know about everything.",
      about: "Some lovely people he met along the way. Each left him a little more curious about the world.",
      contact: "If you've made it this far, we should probably stop pretending this is a casual encounter.",
      outro: "You know enough about him now to introduce him at a dinner party.",
      reel: "He spent eight years learning how to tell stories visually. Then wrote an entire website about it."      // on the films page
    },
    callback: "He'll probably redesign this next week.",
    // click Cue and it says one of these (as well as changing its outfit)
    quips: [
      "Yes, I'm clickable. He's very proud of that.",
      "Poke me again and I'm telling Akshaan.",
      "He says he's a minimalist. Look around.",
      "I'd share his secrets, but he wrote my lines.",
      "He rehearses being spontaneous. It's going well.",
      "You click, I talk. He calls that interaction design.",
      "He's somewhere nearby, adjusting a single pixel.",
      "Careful. He might put you in a film.",
      "He has strong opinions about fonts. Please don't ask.",
      "Still clicking? He'd call that audience engagement."
    ],
    // A look can have lines of its own: another opener (a line break puts the rest on a second line) and its own
    // quips for a click. (The Jobs look has a line for each version a click brings instead: cap, dark glasses, white earphones, an apple,
    // a mortarboard). The jokes are Cue's, in its own voice: nods to things he said, not quotations.
    looks: {
      jobs: {
        // He does not introduce himself as Cue. These are the owner's approved lines (16 December 2026).
        intro: ["This is Akshaan. A creative scientist, among other things."],
        lines: {
          hero: "He built me with Claude Code, Codex and a little bit of love. Mostly the first two.",
          heroMore: "You can scroll. We used a lot of AI credits to make this.",          // said once, a few seconds later, if the visitor is still on the first screen
          brands: "You can swipe. The films are here. The other tab is where he explains how he engineered the films. Both tabs think they're the main tab.",
          films: "Keep scrolling. This is the fun part.",
          filmsMore: "Akshaan wanted the work to speak for itself. Then he hired me to introduce everybody.",   // once the whole wall has been seen
          reel: "I've seen the showreel so many times I now anticipate the cut before the music does.",
          cases: "Well, that's some reading. He needs an espresso before reading it himself.",
          contact: "Well, as I have famously said, the dots join backwards. But do join the dots. Connect with him here.",
          outro: "I will follow you to whichever page you pick. You can rely on me."
        },
        // A click turns him into the next of these versions (see uVar in js/cue.js: 5 mortarboard, 3 dark lenses and
        // earphones, 1 cap, 0 as he comes) and he says that version's line. The other versions are for the sections.
        cycle: [5, 3, 1, 0],
        clicks: {
          5: "Yes, I am Steve. Steve Jobs. Wanted to introduce you to Akshaan!",
          3: "Yes! I made Pixar and Apple. Move on! Focus on Akshaan.",
          1: "Filmmaker, creative technologist and engineer.",
          0: "I don't have more time for this. My ghost has to look after the design team of iPhone 20. They really need some new features."
        }
      }
    },
    // click Cue and it turns round in 3D into the next outfit. Each one is a part of Akshaan's work. It says nothing new.
    outfits: [
      { id: "phones", look: "happy" }, { id: "shades", look: "smug" }, { id: "beret", look: "wink" }, { id: "headset", look: "surprised" },
      { id: "hardhat", look: "smug" }, { id: "goggles", look: "starry" }, { id: "gradcap", look: "shy" }, { id: "none", look: "normal" }
    ]
  },

  // 01 Hello
  // 01 The hero, at a glance. "Weaving humanity into technology." is borrowed from Everett Katigbak's portfolio at
  // Akshaan's request: confirm permission (or choose another line) before launch. "30 years of creative living" is a
  // personal tagline, not work experience: confirm the age before launch.
  // The first thing anyone sees, while they choose the voice or not: who this site is about, in a few lines
  ask: {
    name: "Akshaan Kumar",
    line: "Creative scientist. Filmmaker, creative technologist and entrepreneur.",
    facts: ["8+ years telling stories", "100+ films", "Senior Creative Lead at ShopOS"]
  },

  heroHead: {
    title: "Weaving humanity into technology.",
    roles: "Artist. Engineer. Entrepreneur. Creative Technologist.",
    years: [["8+ years", " of professional experience."], ["30 years", " of creative living."]],
    now: "Senior Creative Lead at ShopOS · Bengaluru, India",
    work: "Selected work",
    cv: "Download CV ↓",
    mac: "AKSHAAN"                                   // pressed into the front of the small computer
  },

  hero: {
    hello: "Hello, I'm Akshaan.",
    rolePrefix: "I'm",
    roles: ["a creative scientist.", "a storyteller.", "a filmmaker.", "a creative technologist.", "an AI-native builder.", "a creative business leader."],
    // The introduction, read a paragraph at a time as the page scrolls.
    //   text    *stars* mark a phrase for a hand-drawn loop (or an underline if it is long); ~tildes~ always underline
    //   record  rows that join the list on the right while this paragraph is read
    //   wear    what Cue puts on for it: phones, beret, headset, hardhat, goggles, gradcap or none
    //   look    Cue's face while it is read: neutral, welcome, amused, skeptical, contemplative, delighted, deadpan,
    //           surprised, proud, affectionate, confused or playful
    story: [
      { text: "Over the past eight years, I’ve directed films, built AR and VR experiences, and led creative teams working with AI. I’m happiest when an idea we’ve been talking about finally becomes something we can watch, try, or put in someone’s hands.",
        look: "welcome", wear: "none", record: [{ label: "Years telling stories", value: "8+" }, { label: "Fiction and branded films", value: "100+" }] },
      { text: "I earned a B.A. in Hindustani Classical Music and a B.Tech. in Mechanical Engineering from Thapar. Running a creative business made me curious about what it takes to grow one, so I went to *IIM Ahmedabad* to study management in creative businesses.",
        look: "contemplative", wear: "gradcap", record: [{ label: "Disciplines studied", value: "3" }] },
      { text: "I co-founded *Creatiwe Global* and built it from scratch. At ShopOS, I bring in enterprise projects and lead them from the first conversation to launch. I still write scripts, direct films, and get particular about the edit.",
        look: "proud", wear: "hardhat", record: [{ label: "Views on Creatiwe campaigns", value: "150M+" }, { label: "Programmes delivered at Creatiwe", value: "120+" }, { label: "Creative assets a day, at peak", value: "2,000" }, { label: "Individualised ads at ShopOS", value: "15k" }] },
      { text: "*Culture is the moat.* Creative businesses are emotional businesses. In the age of AI, I try to create rooms where people enter flow and do the best work of their lives.",
        look: "affectionate", wear: "none", record: [{ label: "People on the ShopOS creative team", value: "29" }] }
    ]
  },

  // 02 ShopOS: the ring holds the ShopOS work; the words below it are the wireframe's
  carousel: {
    name: "ShopOS",
    items: [
      { id: "shopos", name: "ShopOS", href: "",
        blurb: "We roll up taste. ShopOS brings creative agencies with taste together, and gives each one every AI model in one place and a memory of how it works." },
      { id: "herdunherd", name: "herdunherd", href: "", blurb: "A creative studio for brands that live on social. It reads what a whole category posts, then makes the one thing nobody else is making." },
      { id: "content-factory", name: "Content Factory", href: "", blurb: "A production studio and a creative team on one loop: ideas, scripts, shoots, edits and posting, every day, so a brand's channels never go quiet." },
      { id: "crafeed", name: "Crafeed", href: "", blurb: "Performance marketing under one roof: the paid ads, the creative that runs in them, and the Shopify store they land on." },
      { id: "4lunches", name: "4Lunches", href: "", blurb: "Voice agents that answer every call in a brand's own voice, day or night, and get the next step done." },
      { id: "ktlg", name: "KTLG", href: "", blurb: "Catalog testing: variations of product pictures and pages, tried against each other, and only the winner ships." },
      { id: "jammie", name: "jammie", href: "", blurb: "An ideas feed for a store: ideas ready to make, one card at a time. Keep what fits, or jam on it with the team." },
      { id: "sloosh", name: "Sloosh", href: "", blurb: "The AI studio the agencies make their work in: every image and video model in one place, from idea to final cut." }
    ],
    title: "Building a creative business inside an AI company.",
    focus: "I lead creative strategy and business development for enterprise accounts. I originate opportunities, shape the solution, own the pitch and commercials, and lead the team through production and delivery. The work spans brand films, AI production systems and scalable commerce content.",
    pill: "Senior Creative Lead",
    // figures under the copy. Each shows only once `approved` is true: Akshaan confirms scope, as-of date and permission.
    metrics: [
      { value: "29", label: "Creative team members", approved: true },
      { value: "15,000", label: "Personalised distributor ads", approved: true },
      { value: "~67%", label: "Selected production budget reduction", approved: false },
      { value: "75%", label: "Shorter microdrama turnaround", approved: false }
    ]
  },

  // 03 Brands: the dial, then the train of names
  dial: {
    all: "View all films",
    items: [
      // the owner's order (15 December 2026). `vid` is a film in media/; `pics` stills that take turns; neither, an empty
      // screen until the film arrives. `badge` is a small label on the screen.
      { brand: "Fizzy Goblet", vid: "ai-jutti", hold: 1400, line: "A festive film with Kareena Kapoor, via ShopOS" },
      { brand: "Diljit × BMW", pics: ["joytown-aftermovie"], link: "case-studies/diljit-dosanjh.html#films", line: "Live edits for Diljit Dosanjh, BMW social content and The Chainsmokers video" },
      { brand: "Van Heusen", vid: "ai-rhea", loop: "onam-dial", badge: true, heading: "Van Heusen Onam", line: "An AI festive film, selected for the Seedance 2.5 showcase." },
      { brand: "Glucon-D", vid: "glucon-dance", loop: "glucon-summer-dial", loopAudio: true, heading: "Glucon-D Summer Campaign", line: "Four TVCs for a multilingual summer campaign." },
      { brand: "Teachmint", vid: "teachmint-x", loop: "teachmint-dial", heading: "Teachmint X · AI-powered interactive classrooms", line: "Eight product films in two shooting days." },
      { brand: "GAIL", vid: "gail-fire", loop: "gail-dial", line: "Interactive fire simulation" },
      { brand: "Coke Zero Zero", vid: "sp-coke-zero-zero", heading: "Coke Zero Zero · Social launch", line: "3D product films, AI-generated videos and stills for social." },
      { brand: "BMW", loop: "bmw-render-dial", heading: "BMW India · Automotive CGI", line: "Blender scene setup, material previews and finished campaign renders.", link: "case-studies/bmw-official-renders.html#visual", linkText: "See the render breakdown ↗" }
    ]
  },

  clients: {
    kicker: "Brands",
    label: "Brands, agencies & collaborators",
    caption: "Selected engagements and collaborations across my career.",
    // the grid shows twelve at a time and the rest come round; the owner's first seven lead (14 December 2026)
    rows: [
      ["Indian Oil", "BMW", "WLDD", "CRED", "Van Heusen", "Porsche", "Mothercare", "Dabur", "Samsung", "PwC", "Kookaburra", "SHEIN"],
      ["Saudi Ministry of Investment", "Rediffusion", "One Hand Clap", "Amazon Basics", "Prime Video", "L'Oréal", "Suroskie", "Emami", "Schbang", "RX Global", "StoryTV"]
    ]
  },

  // 04 Films: the reel wall, then the showreel
  reel: { kicker: "Films", title: "Enough talking. Roll the films." },
  showreel: {
    caption: "Play showreel. Sound on, if you can.",
    linkLabel: "Explore all films →"
  },

  // 04 Work: the brands grid beside the reel of films
  work: {
    title: "Who I've worked with, and what we made.",
    sub: "Brands, agencies and collaborators. And the films, on a reel.",
    play: "Play showreel"
  },

  // 05 Cases: the ones the ShopOS section above does not already open
  cases: {
    kicker: "Cases",
    title: "Good stories. Better outcomes.",
    sub: "Selected work from across my career: films, systems and the businesses behind them.",
    allCta: "Explore all case studies →",
    cta: "Read the case →",
    // the owner's featured six, in order (15 December 2026)
    cards: [
      { id: "van-heusen", brand: "Van Heusen", title: "One brand. Thousands of local stories.", meta: "Personalised films at scale · ShopOS" },
      { id: "glucon-d", brand: "Glucon-D", title: "Four TV spots. One energy campaign.", meta: "Dance · Cycling · Commuting · Family" },
      { id: "fizzy-goblet", brand: "Fizzy Goblet", title: "Kareena Kapoor Khan in a digitally built palace.", meta: "Green screen · Digital environments · ShopOS" },
      { id: "gail-fire-simulation", brand: "GAIL / ONGC", title: "A VR fire drill inside a simulated plant.", meta: "Fire and evacuation simulation" },
      { id: "kookaburra", brand: "Kookaburra India", title: "Taking Kookaburra’s cricket story into India.", meta: "Athlete-led storytelling · Brand strategy" },
      { id: "bmw-official-renders", brand: "BMW India", title: "Before generative AI, there was craft.", meta: "Automotive CGI · Creative direction" }
    ]
  },

  // 06 Career: the chapter carousel, most recent first, then education
  chapters: {
    kicker: "Career",
    title: "My career at a glance.",
    items: [
      { n: "01", poster: "The Second Renaissance", place: "ShopOS", role: "Senior Creative Lead", years: "Jul 2026–Present",
        quote: "The future arrived. It needed a pitch deck.", caption: "Enterprise AI, 29-member team, BrandOS." },
      { n: "02", poster: "The Founder", place: "Creatiwe Global", role: "Co-Founder & Creative Marketing Head", years: "Jul 2022–Oct 2025",
        quote: "The business plan was beautifully optimistic.", caption: "25 core team members; 250+ specialists; 120+ programmes; 150M+ cumulative views." },
      { n: "03", poster: "World 2.0", place: "Metabloqs", role: "Creative Head", years: "Jan 2021–Jun 2022",
        quote: "Explaining imaginary worlds to very real investors.", caption: "Product narratives and investor communication supporting CHF 1.25M fundraising." },
      { n: "04", poster: "Reality, Extended", place: "Immersio Labs", role: "Experiential Marketing Lead", years: "Mar 2020–Nov 2020",
        quote: "Reality was apparently not enough.", caption: "AR/VR for Samsung and Indian Oil." },
      { n: "05", place: "Fork Media Group", role: "Head of Fiction Content", years: "Oct 2018–Jan 2020",
        quote: "Plot twists were easier than production schedules.", caption: "100+ fiction and branded films across digital media brands.",
        about: "An ad-tech and digital media group combining advertising technology with content creation and publishing.",
        brands: ["Curly Tales", "Mashable India", "IGN India", "Hauterfly", "AskMen India"] },
      { n: "06", poster: "On Air", place: "Radio Mirchi", role: "Content Creator / Digital Intern", years: "Jul 2018–Sep 2018",
        quote: "The first brief came with a microphone.", caption: "Early digital content and storytelling." }
    ]
  },

  education: {
    title: "How I learned to make things.",
    closing: "Music shaped my ear. Engineering shaped how I build. Management taught me how to grow the work.",
    // the latest first (owner, 15 December 2026); the pen lines run back from the earliest
    items: [
      // place: the short name on the book; full / credential / notes: the full wording under it (designer brief v2.6;
      // Akshaan to confirm against the certificates, and Prof. Karna's permission, before launch)
      { place: "IIM Ahmedabad", detail: "Management in Creative Businesses · Strategy & scale", years: "2026", logo: "assets/edu/iima-logo.svg",
        full: "Indian Institute of Management Ahmedabad", credential: "Management in Creative Businesses, Creative & Cultural Business Programme (CCBP)",
        notes: ["Mentored by Prof. Amit Karna", "CreativeOS concept selected by IIMA Ventures"],
        book: { pages: [
          [["assets/edu/iima/campus.webp", "The brick courtyard at IIM Ahmedabad"], ["media/photos/iima-arrival-sm.webp", "Akshaan at the IIM Ahmedabad entrance"]],
          [["assets/edu/iima/workshop.webp", "An IIM Ahmedabad workshop"], ["assets/edu/iima/cohort.webp", "The cohort with its Draw Yourself project"]],
          [["assets/edu/iima/classroom.webp", "A classroom discussion"], ["media/photos/p-iap8674-sm.webp", "Speakers at the IIM Ahmedabad lectern"]],
          [["assets/edu/iima/after-class.webp", "Akshaan with Prof. Amit Karna and classmates"], ["media/photos/amit-karna.webp", "Akshaan with Prof. Amit Karna"]],
          [["media/photos/iima-stage-sm.webp", "Akshaan receiving his programme certificate"]],
          [["media/photos/iima-certificate-sm.webp", "Akshaan with his certificate on campus"]]
        ] } },
      { place: "Thapar Institute", detail: "Mechanical Engineering · Logic & systems", years: "Apr 2014–Jun 2018", logo: "assets/edu/thapar-logo.png",
        full: "Thapar Institute of Engineering & Technology", credential: "Bachelor of Technology (B.Tech.), Mechanical Engineering",
        notes: ["Engineering taught me to think in systems: how design decisions, constraints and components shape the whole."] },
      { place: "Prayag Sangeet Samiti", detail: "B.A. Hindustani Classical Music · Emotion & expression", years: "2012",
        full: "Prayag Sangeet Samiti", credential: "Bachelor of Arts, Hindustani Classical Music",
        notes: ["Five-year programme", "First Division with Distinction"] }
    ],
    // learning that is not a qualification: a card after the books
    internet: {
      title: "The internet was my other university.",
      // short enough to read at a glance: it is written by hand on a note
      text: "Thank you, YouTube, Discord, Substack and every creator who taught me without knowing it.",
      long: "Some of my best teachers never knew they were teaching me. From Unreal Engine and interface design to cinematography and AI, I owe much of my practical education to the people who shared what they knew online. Thank you, YouTube, Discord, Substack and the countless independent creators who made learning accessible.",   // the full version (not shown)
      tags: ["Unreal Engine", "UI/UX", "Filmmaking", "Cinematography", "Prompt design"]
    }
  },

  // 07 Lab
  lab: {
    kicker: "Lab",
    title: "The Lab.",
    sub: "Good taste. Better systems. Human intelligence.",
    // exactly two projects (designer brief v2.6), both planned: never shown as shipped or delivered until they are
    cards: [
      { id: "campaign-engine", title: "Multi-Agent Campaign Production", meta: "Planned · independent demo",
        blurb: "An agentic production pipeline designed to transform a single hero product image into a coordinated library of advertising assets.",
        chips: ["Agentic workflow", "Generative production"] },
      { id: "enterprise-pitch", title: "Interactive Enterprise Pitch", meta: "Planned · independent demo",
        blurb: "An enterprise proposal, built as an experience: research, film, interactive storytelling, commercial modelling and working technology demonstrations.",
        chips: ["Film", "Interactive", "Commercial model"] }
    ],
    openTitle: "Problems I'm currently losing sleep over.",
    openSub: "Open Lab. First up: computational geometry for handmade rugs."
  },

  // 08 About
  about: {
    kicker: "About",
    title: "Not everything needs a business model.",
    // How I work: exactly four principles (designer brief v2.6, section 10). Each has one of his own photographs (media.js, principles).
    howTitle: "How I work.",
    how: [
      { t: "Thinking through making.", b: "A prototype is often my way of asking a question." },
      { t: "Finding the missing dot.", b: "Sometimes the answer isn't a new invention. It's a relationship between things that already exist." },
      { t: "The business of beautiful ideas.", b: "Shakespeare was a shareholder. Michelangelo worked on commission." },
      { t: "Making possibilities tangible.", b: "A film, a prototype or a working business model can move a conversation further than a hundred slides." }
    ],
    mentorsTitle: "Some lovely people he’s met along the way.",
    // handwritten round the photographs, in blue ink
    ink: { name: "AKSHAAN, OFF THE CLOCK", placeLabel: "LOCATION:", placeStruck: "SOMEWHERE COLD", place: "BENGALURU, INDIA" },
    mentorsIntro: "What mentors, collaborators and clients said about working with Akshaan. Quotation marks indicate their own words. The rest is paraphrased.",
    mentors: [
      { name: "Prof. Amit Karna", topic: "Strategy & leadership", photoAlt: "Prof. Amit Karna and Akshaan together at IIM Ahmedabad",
        role: "Professor of Strategy and Dean of Alumni & External Relations, IIM Ahmedabad",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "What stood out to me was how quickly Akshaan spots opportunities and connects the dots. He brings structure to creative work, thinks strategically about where an idea could go, and leads with empathy.",
        note: "Prof. Karna mentored me at IIM Ahmedabad while I was working through the business behind CreativeOS. I took the questions from those conversations back into the way I build." },
      { name: "Nawazuddin Siddiqui", topic: "Filmmaking", video: true,
        role: "Hindi cinema actor · National Film Award winner · Two Filmfare OTT wins · International Emmy nominee",
        quote: "bahot bdiya yaar mere ko bahot acha laga" },
      { name: "Nitin Saluja", topic: "Creative ideas", role: "Government & Public Affairs, LEGO APAC", role2: "London School of Economics and Political Science (LSE)",
        logo: "assets/brands/lego.svg", logoAlt: "LEGO",
        testimonial: "I loved Akshaan’s ideas, especially the unexpected directions he took them in." },
      { name: "Chitra", topic: "Teamwork & turnaround", role: "Van Heusen Innerwear", role2: "On the work of Team ShopOS",
        logo: "assets/brands/van-heusen.png", logoAlt: "Van Heusen Innerwear",
        quote: "Really happy with the output however what actually makes me thrilled is the team’s spirit to make everything happen! […] Really cannot believe you guys did this in 3 DAYS" },
      { name: "Anchal Jain", topic: "AI & creative technology", role: "Co-chair, IIM Ahmedabad CCBP · Founding partner, Val-More Action Advisory",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "I’m sceptical of AI, but I love Akshaan’s films. He knows where the technology can serve the story, and he can take an idea all the way to a finished film." },
      { name: "Megha Schauwecker", topic: "Commitment", role: "Co-founder, Metabloqs",
        logo: "assets/brands/metabloqs.png", logoAlt: "Metabloqs",
        testimonial: "When Akshaan commits to something, I know he’ll see it through." },
      { name: "Marc-André Schauwecker", topic: "Client relationships", role: "President, Swiss Association of MBAs",
        logo: "assets/brands/swissmbas.png", logoAlt: "Swiss Association of MBAs", logoDark: true,
        testimonial: "I trusted Akshaan’s creative eye. I appreciated how professionally he worked with clients and how he helped us build those relationships." }
    ]
  },

  // 09 Contact
  closing: {
    title: "Curious about what comes next.",
    sub: "I'm interested in ambitious problems, meaningful stories and organisations that believe creativity and technology can change how businesses work.",
    line: "Let's make something interesting.",
    cta: "Connect the dots",      // opens his email (designer brief v2.6)
    cv: "Download CV ↓",
    outro: "The next chapter might be with you. Shall we talk?"
  },

  footer: {
    line: "Imagined by Akshaan, in Bengaluru. Cue says hi."
  },

  films: {
    title: "All films.",
    // the film the page opens on, large
    featured: { vid: "ai-jutti", title: "Fizzy Goblet", tag: "With Kareena Kapoor", link: "case-studies/fizzy-goblet.html" },
    sub: "Live-action campaigns, AI films, CGI, event films and virtual worlds. I shape the story and the look. Teams of artists, editors and technologists make the frames, and the credit is theirs.",
    sections: [
      { id: "ai", n: "01", label: "AI Studio", own: true,
        title: "More from the AI studio.",
        body: "Brand films, launch promos, fashion films and music made with generative tools.",
        items: [
          { vid: "ai-vh", title: "Van Heusen", link: "case-studies/van-heusen.html" },
          { vid: "ai-jutti", title: "Fizzy Goblet", tag: "Festive jutti film", link: "case-studies/fizzy-goblet.html" },
          { vid: "ai-rhea", title: "Rhea", tag: "AI film" },
          { vid: "ai-prime-day", title: "10th Prime Day" },
          { vid: "ai-fodl-01", title: "AI film", tag: "01" },
          { vid: "ai-fodl-abluka", title: "Abluka", tag: "AI film" },
          { vid: "ai-cee", title: "AI film", tag: "02" },
          { vid: "ai-fashion-01", title: "Fashion film" },
          { vid: "ai-promo-02", title: "Promo" },
          { vid: "studio:techno-fest", title: "Techno fest", tag: "AI film" },
          { vid: "studio:ai-music-video", title: "AI music video" }
        ] },
      { id: "live-action", n: "02", label: "Live action", own: true,
        title: "Shot for real.",
        body: "Commercials, brand films and TV spots shot on set, with cast and crew.",
        items: [
          { vid: "yt:4OdqGicOt8M", title: "Airbnb", tag: "Brand film" },
          { vid: "yt:X811HnD3-n8", title: "Paragon", tag: "TVC with Hrithik Roshan" },
          { vid: "yt:Qp3NQcOXTww", title: "Paragon Footwear", tag: "We Touch Every Indian’s Feet" },
          { vid: "studio:lexus", title: "Lexus India" },
          { vid: "studio:tata", title: "Tata" },
          { vid: "yt:olHwsCtQUWY", title: "Sensodyne", tag: "Digital film" },
          { vid: "yt:vowvYi1YxEU", title: "Sensodyne", tag: "Digital film 2" },
          { vid: "studio:sensodyne", title: "Sensodyne" },
          { vid: "studio:mahindra", title: "Mahindra" },
          { vid: "studio:ola", title: "Ola" },
          { vid: "yt:m3zuFnbaNoE", title: "Sofit", tag: "#HitRefresh · Almond Drink" },
          { vid: "yt:IjD4HPCin6M", title: "Coca-Cola", tag: "Yeh Diwali Coca-Cola Wali Diwali" },
          { vid: "glucon-dance", title: "Glucon-D", tag: "Energy for dance" },
          { vid: "glucon-parents", title: "Glucon-D", tag: "Energy for parents" },
          { vid: "glucon-commute", title: "Glucon-D", tag: "Energy for the commute" },
          { vid: "glucon-cycling", title: "Glucon-D", tag: "Energy for cycling" },
          { vid: "studio:kirloskar", title: "Kirloskar" }
        ] },
      { id: "events", n: "03", label: "Events", own: true,
        title: "Nights worth filming.",
        body: "Films from live events and brand experiences.",
        items: [
          { vid: "studio:bmw-joytown", title: "BMW JOYTOWN", tag: "With Diljit Dosanjh", link: "case-studies/diljit-dosanjh.html" },
          { vid: "cgi-export-connect", title: "Export Connect 2024" }
        ] },
      { id: "series", n: "04", label: "Series & documentary", own: true,
        title: "Longer stories.",
        body: "Series promos, documentary and music films.",
        items: [
          { vid: "studio:leila", title: "Leila", tag: "Netflix series" },
          { vid: "studio:history-tv", title: "History TV18" },
          { vid: "studio:amrit-ramnath", title: "Amrit Ramnath", tag: "Music video" }
        ] },
      { id: "brands", n: "05", label: "Brand & social", own: true,
        title: "Made for brands.",
        body: "Launch films, product stories and social cuts for fashion, fragrance, finance, sport and technology brands.",
        items: [
          { vid: "sp-levis-editorial", title: "Levi's", tag: "Editorial" },
          { vid: "sp-levis-lifestyle", title: "Levi's", tag: "Lifestyle" },
          { vid: "sp-jockey", title: "Jockey" },
          { vid: "sp-jock-jones", title: "Jack & Jones" },
          { vid: "sp-nothing-teaser", title: "Nothing", tag: "Teaser" },
          { vid: "sp-agilitas-25hrs", title: "Agilitas", tag: "25 Hrs shoe" },
          { vid: "sp-agilitas-4k", title: "Agilitas" },
          { vid: "sp-bon-credit-1", title: "Bon Credit", tag: "01" },
          { vid: "sp-bon-credit-2", title: "Bon Credit", tag: "02" },
          { vid: "sp-shein-1", title: "SHEIN", link: "case-studies/shein.html" },
          { vid: "sp-van-heusen-diwali", title: "Van Heusen", tag: "Diwali", link: "case-studies/van-heusen.html" },
          { vid: "sp-cerise", title: "Cerise", tag: "Eau de parfum" },
          { vid: "sp-aristocrat-femme", title: "Aristocrat Femme" },
          { vid: "sp-aurum-summer", title: "Aurum Summer" },
          { vid: "sp-rani-jeans", title: "Risen Jeans", tag: "Rani" },
          { vid: "sp-shasta-jeans", title: "Flying Monkey Jeans", tag: "Shasta" },
          { vid: "sp-stacie-jeans", title: "KanCan Jeans", tag: "Stacie" },
          { vid: "sp-thanksgiving", title: "Thanksgiving" },
          { vid: "sp-anniversary", title: "Anniversary" },
          { vid: "sp-video-1", title: "Social film", tag: "01" },
          { vid: "sp-video-1b", title: "Social film", tag: "02" },
          { vid: "sp-sloosh-micro-drama", title: "Sloosh", tag: "Micro-drama launch" },
          { vid: "studio:bengaluru-fc", title: "Bengaluru FC" }
        ] },
      { id: "product", n: "06", label: "Product films", own: true,
        title: "One object, all the attention.",
        body: "Short product films for fashion and fragrance: built around a single object and a single idea.",
        items: [
          { vid: "best-abyss-tote", title: "Subculture", tag: "Abyss tote" },
          { vid: "best-lighter-holder", title: "Subculture", tag: "Lighter holder" },
          { vid: "best-pandoras-box", title: "Subculture", tag: "Pandora's box" },
          { vid: "best-touch-of-death", title: "Subculture", tag: "Touch of death" },
          { vid: "best-maison-1", title: "Maison", tag: "01" },
          { vid: "best-maison-2", title: "Maison", tag: "02" },
          { vid: "best-ajmal", title: "Ajmal" },
          { vid: "best-psyfyi", title: "PSYFYI" },
          { vid: "best-fizzix", title: "Fizzix", tag: "Brand film" },
          { vid: "best-brandfilm-02", title: "Brand film" },
          { vid: "best-esdee", title: "ESDEE" },
          { vid: "best-fibo", title: "FIBO", tag: "Ad" }
        ] },
      { id: "cgi", n: "07", label: "CGI", own: true,
        title: "Products where they couldn’t be.",
        body: "CGI films that set a product into a real street, landmark or skyline.",
        items: [
          { vid: "cgi-dabur-gulabari", title: "Dabur Gulabari" },
          { vid: "cgi-dabur-marching", title: "Dabur", tag: "March past" },
          { vid: "cgi-dabur-ram-mandir", title: "Dabur", tag: "Ayodhya" },
          { vid: "cgi-dhara-oil", title: "Dhara" },
          { vid: "cgi-jiomart-1", title: "JioMart", tag: "01" },
          { vid: "cgi-jiomart-2", title: "JioMart", tag: "02" },
          { vid: "cgi-fair-handsome", title: "Fair and Handsome" },
          { vid: "cgi-gulp", title: "Gulp" },
          { vid: "cgi-laneige", title: "Laneige", tag: "Lip masks" },
          { vid: "cgi-lf-bakery", title: "Bakery" },
          { vid: "cgi-suroskie-2", title: "Suroskie" },
          { vid: "cgi-suroskie-oil", title: "Suroskie", tag: "Oil" },
          { vid: "cgi-mobile-case", title: "Phone case" }
        ] },
      { id: "worlds", n: "08", label: "XR & simulations", own: true,
        title: "Places you can walk into.",
        body: "Virtual worlds, a fire-safety simulator, a VR science lab and product films for an interactive panel.",
        items: [
          { vid: "gail-walkthrough", title: "GAIL fire simulator", tag: "Walkthrough", link: "case-studies/gail-fire-simulation.html" },
          { vid: "gail-fire", title: "GAIL fire simulator", tag: "Fire", link: "case-studies/gail-fire-simulation.html" },
          { vid: "gail-cinematics", title: "GAIL", tag: "Cinematic" },
          { vid: "cgi-metabloqs-retail", title: "Metabloqs", tag: "The next era of retail", link: "case-studies/metabloqs.html" },
          { vid: "cgi-metabloqs-paris", title: "Metabloqs", tag: "Meta Paris", link: "case-studies/metabloqs.html" },
          { vid: "meta-kempinski", title: "Metabloqs × Kempinski", link: "case-studies/metabloqs.html" },
          { vid: "meta-metabloqs-2", title: "Metabloqs", tag: "World" },
          { vid: "meta-retail", title: "Metabloqs", tag: "Retail" },
          { vid: "meta-ecloset", title: "eCloset" },
          { vid: "acadally-food", title: "AcadAlly", tag: "Food and where it comes from" },
          { vid: "acadally-fiber", title: "AcadAlly", tag: "Fibre to fabric" },
          { vid: "teachmint-x", title: "Teachmint X", link: "case-studies/teachmint.html" },
          { vid: "teachmint-x2", title: "Teachmint X2", link: "case-studies/teachmint.html" }
        ] }
    ]
  }
};
