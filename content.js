/* Imagined by Akshaan: site copy. Words only; layout lives elsewhere.
   The home page keeps the site's original pieces (ring, reel wall, dial, brand train, chapter carousel,
   showreel, cards, closing). Their order and words follow Akshaan's unified wireframe (V21), including every line Cue says.
   Open questions before publishing (facts, permissions, figures) are kept in the private media register, not here. */
window.CONTENT = {
  person: {
    name: "Akshaan Kumar",
    short: "Akshaan",
    email: "hello.akshaan@gmail.com",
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
    { label: "Films", href: "index.html#films" },
    { label: "Case Studies", href: "case-studies.html" },
    { label: "Lab", href: "lab.html" },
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
      hero: "Aristotle believed all knowledge was connected. LinkedIn would prefer a single job title.",
      heroBack: "Oh, you're back! Either you liked it or forgot something. Both are acceptable.",
      shopos: "Every renaissance begins with a new way of seeing the world. At ShopOS, he's helping build the next one for e-commerce.",
      brands: "He insisted this wasn't showing off. Then asked me to make the logos bigger.",
      films: "He spent eight years learning how to tell stories visually. Then wrote an entire website about it.",
      cases: "Behind every beautiful frame is a business problem. And usually someone asking for another revision.",
      career: "Radio, films, virtual worlds, entrepreneurship and AI. Apparently, career progression is not a linear concept.",
      education: "Da Vinci never had to choose between art and engineering.",
      lab: "The trouble with knowing a little about many things is discovering how little you know about everything.",
      about: "Some lovely people he met along the way. Each left him a little more curious about the world.",
      contact: "If you've made it this far, we should probably stop pretending this is a casual encounter.",
      outro: "You know enough about him now to introduce him at a dinner party."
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
    // click Cue and it turns round in 3D into the next outfit. Each one is a part of Akshaan's work. It says nothing new.
    outfits: [
      { id: "phones", look: "happy" }, { id: "beret", look: "wink" }, { id: "headset", look: "surprised" },
      { id: "hardhat", look: "smug" }, { id: "goggles", look: "starry" }, { id: "gradcap", look: "shy" }, { id: "none", look: "normal" }
    ]
  },

  // 01 Hello
  // 01 The hero, at a glance. "Weaving humanity into technology." is borrowed from Everett Katigbak's portfolio at
  // Akshaan's request: confirm permission (or choose another line) before launch. "30 years of creative living" is a
  // personal tagline, not work experience: confirm the age before launch.
  heroHead: {
    title: "Weaving humanity into technology.",
    roles: "Artist. Engineer. Entrepreneur. Creative Technologist.",
    years: [["8+ years", " of professional experience."], ["30 years", " of creative living."]],
    now: "Senior Creative Lead at ShopOS · Bengaluru, India",
    work: "Selected work",
    cv: "Download CV ↓"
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
      { text: "For over 8 years, I've turned complex ideas into stories, ~directed films~, built *creative businesses* and led multidisciplinary teams across AI, AR and VR.",
        look: "welcome", wear: "none", record: [{ label: "Years telling stories", value: "8+" }, { label: "Fiction and branded films", value: "100+" }] },
      { text: "A B.A. in Hindustani Classical Music, a B.E. in Mechanical Engineering from Thapar, and Management in Creative Businesses at *IIM Ahmedabad*. An unusual combination. Surprisingly useful.",
        look: "contemplative", wear: "gradcap", record: [{ label: "Disciplines studied", value: "3" }] },
      { text: "Music taught me emotion. Engineering taught me systems. *Entrepreneurship* taught me that both need to make commercial sense.",
        look: "amused", wear: "phones" },
      { text: "I've built a creative business from scratch and worked with global brands. I still write scripts, direct films and build workflows. Leadership hasn't cured me of being particular about the edit.",
        look: "proud", wear: "hardhat", record: [{ label: "Views on Creatiwe campaigns", value: "150M+" }, { label: "Programmes delivered at Creatiwe", value: "120+" }] },
      { text: "We're entering a *creative renaissance*. AI has democratised execution, not imagination. Taste and judgment matter more than ever.",
        look: "delighted", wear: "headset", record: [{ label: "Creative assets a day, at peak", value: "2,000" }, { label: "Individualised ads at ShopOS", value: "15k" }] },
      { text: "*Culture is the moat.* Creative businesses are emotional businesses. In the age of AI, I try to create rooms where people enter flow and do the best work of their lives.",
        look: "affectionate", wear: "none", record: [{ label: "People on the ShopOS creative team", value: "29" }] },
      { text: "I lead with curiosity, high standards and the audacity to own business outcomes. I dislike borrowed opinions and mediocre ideas wearing expensive presentations. I take the work seriously. ~Myself, considerably less so.~",
        look: "playful", wear: "goggles" }
    ]
  },

  // 02 ShopOS: the ring holds the ShopOS work; the words below it are the wireframe's
  carousel: {
    kicker: "ShopOS",
    items: [
      { id: "shopos-films", name: "ShopOS Films", status: "Ongoing",
        blurb: "Hybrid, VFX and fully generated films for brands.", meta: "Generative and hybrid films", href: "films.html" },
      { id: "ai-dramas", name: "AI Dramas", status: "Shipped",
        blurb: "Vertical micro-dramas. Forty episodes, same faces throughout.", meta: "Series made for phones", href: "films.html#dramas" },
      { id: "van-heusen", name: "Van Heusen", status: "Case study",
        blurb: "One brand. Thousands of local stories.", meta: "12,476 personalised films", href: "case-studies/van-heusen.html" },
      { id: "shein", name: "SHEIN", status: "Case study",
        blurb: "Fashion moves fast. So does the pipeline.", meta: "5,000+ SKUs a month", href: "case-studies/shein.html" },
      { id: "fizzy-goblet", name: "Fizzy Goblet", status: "Case study",
        blurb: "A castle without the cost.", meta: "3.8M views", href: "case-studies/fizzy-goblet.html" },
      { id: "amazon-basics", name: "Amazon Basics", status: "In progress",
        blurb: "One operating system. Ten thousand products.", meta: "BrandOS", href: "case-studies/amazon-basics.html" }
    ],
title: "Building a creative business inside an AI company.",
    footSoft: "A $20M-funded AI-native creative and commerce startup, backed by Binny Bansal's 3STATE Ventures.",
    // the mandate (designer brief v2.6): no money figures, no P&L claim, no growth percentage until one is approved
    paragraphs: [
      "At ShopOS, I'm building a creative business within a technology company. My work spans business development, enterprise client relationships, account management, filmmaking and AI-powered production systems. I bring together commercial thinking, creative ambition and technological possibilities, from the first client conversation through delivery and account growth."
    ],
    aside: "AI has made production faster. Getting everyone to agree on the brief remains a human problem.",
    footCta: "Explore selected engagements →",
    pill: "Senior Creative Lead · 2026 to present",
    // figures under the copy. Each shows only once `approved` is true: Akshaan confirms scope, as-of date and permission.
    metrics: [
      { value: "29", label: "Creative professionals across Bengaluru and Chennai", approved: true },
      { value: "15,000", label: "Individual ads for a distributor network", approved: true },
      { value: "~67%", label: "Selected production budget reduction", approved: false },
      { value: "75%", label: "Shorter microdrama turnaround", approved: false }
    ]
  },

  // 03 Brands: the dial, then the train of names
  dial: {
    items: [
      { brand: "Prime Video", line: "AI-led creative, via ShopOS, 2026" },
      { brand: "SHEIN", line: "Catalogue and lifestyle production at scale, via ShopOS, 2026" },
      { brand: "Van Heusen", line: "Personalisation at scale, via ShopOS, 2026" },
      { brand: "Levi's", line: "Editorial and lifestyle films, via ShopOS" },
      { brand: "Fizzy Goblet", line: "Hybrid film with celebrity likeness, via ShopOS, 2026" },
      { brand: "BMW", line: "3D visualisation, via Creatiwe Global, 2022 to 2025" },
      { brand: "Teachmint", line: "Eight product films in two shooting days, via Creatiwe Global" },
      { brand: "Nothing", line: "Teaser film, via ShopOS" },
      { brand: "Jockey", line: "Brand film, via ShopOS" },
      { brand: "Metabloqs", line: "Virtual worlds and films, as Creative Head, 2021 to 2022" }
    ]
  },

  clients: {
    kicker: "Brands",
    label: "Brands, agencies & collaborators",
    caption: "Selected engagements and collaborations across my career.",
    rows: [
      ["Van Heusen", "Kookaburra", "BMW", "Porsche", "Samsung", "SHEIN", "Mothercare", "Dabur", "Rediffusion", "WLDD", "One Hand Clap", "Amazon Basics"],
      ["Indian Oil", "CRED", "L'Oréal", "PwC", "Saudi Ministry of Investment", "Emami", "Schbang", "RX Global", "Swarovski"]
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
    sub: "I start with the problem, not the medium. Six more, beyond the ShopOS work above.",
    allCta: "Explore all case studies →",
    cta: "Read the case →",
    // AI, long before it was in my job title (designer brief v2.6, section 08): five milestones on a slim date rail.
    // Owner-reported. No client or model is named until the early work, dates and roles are confirmed (see notes).
    ai: {
      title: "AI, long before it was in my job title.",
      lead: "I've been exploring what AI can do for businesses since 2021: first through conversational experiences, then creative workflows, and now enterprise production systems. The tools have changed. The fascination with finding useful applications hasn't.",
      steps: [
        { when: "2021", t: "Conversational AI, before the ChatGPT era.", b: "Exploring conversational AI as an outside collaborator on an early enterprise initiative." },
        { when: "2021 to 2022", t: "Intelligence inside virtual worlds.", b: "Conversational bots, personalised interactions and virtual commerce in metaverse experiences." },
        { when: "2022 onward", t: "Generative AI enters the creative process.", b: "Image generation for concept art, pitch decks, design and visual development." },
        { when: "Late 2022 onward", t: "From tools to client solutions.", b: "Language-model workflows, custom assistants and use cases for businesses, including education." },
        { when: "Now", t: "From experimentation to enterprise infrastructure.", b: "Leading AI-enabled creative production, personalisation and scalable workflows at ShopOS.", link: "case-studies.html" }
      ]
    },
    cards: [
      { id: "diljit-dosanjh", brand: "BMW JOYTOWN", title: "The show couldn't wait. Neither could the content.", meta: "Diljit Dosanjh · Live content · Two days" },
      { id: "bmw-official-renders", brand: "BMW India", title: "Before generative AI, there was craft.", meta: "Automotive CGI · Creative direction" },
      { id: "teachmint", brand: "Teachmint", title: "One product. Eight films. Two shooting days.", meta: "Content strategy · Video production" },
      { id: "kookaburra", brand: "Kookaburra India", title: "Built for the game. Designed for growth.", meta: "Brand strategy · Creative leadership" },
      { id: "metabloqs", brand: "Metabloqs", title: "Building worlds. Creating real business value.", meta: "Brand · Product · Creative technology" },
      { id: "gail-fire-simulation", brand: "GAIL / ONGC", title: "Making dangerous situations safe to experience.", meta: "VR · Simulation · Safety training" }
    ]
  },

  // 06 Career: the chapter carousel, most recent first, then education
  chapters: {
    kicker: "Career",
    title: "A career with a few plot twists.",
    items: [
      { n: "01", poster: "The Second Renaissance", place: "ShopOS", role: "Senior Creative Lead", years: "2026–Present",
        quote: "The future arrived. It needed a pitch deck.", caption: "Enterprise AI, 29-member team, BrandOS." },
      { n: "02", poster: "The Founder", place: "Creatiwe Global", role: "Co-Founder & Creative Marketing Head", years: "2022–2025",
        quote: "The business plan was beautifully optimistic.", caption: "25 core team members; 250+ specialists; 120+ programmes; 150M+ cumulative views." },
      { n: "03", poster: "World 2.0", place: "Metabloqs", role: "Creative Head", years: "2021–2022",
        quote: "Explaining imaginary worlds to very real investors.", caption: "Product narratives and investor communication supporting CHF 1.25M fundraising." },
      { n: "04", poster: "Reality, Extended", place: "Immersio Labs", role: "Experiential Marketing Lead", years: "2020",
        quote: "Reality was apparently not enough.", caption: "AR/VR for Samsung and Indian Oil." },
      { n: "05", poster: "The Fiction Department", place: "Fork Media", role: "Head of Fiction Content", years: "2018–2020",
        quote: "Plot twists were easier than production schedules.", caption: "100+ fiction and branded films across digital media brands." },
      { n: "06", poster: "On Air", place: "Radio Mirchi", role: "Content Creator / Digital Intern", years: "2018",
        quote: "It started with a microphone.", caption: "Early digital content and storytelling." }
    ]
  },

  education: {
    title: "An unusual education.",
    closing: "Apparently, it all connects.",
    items: [
      // place: the short name on the book; full / credential / notes: the full wording under it (designer brief v2.6;
      // Akshaan to confirm against the certificates, and Prof. Karna's permission, before launch)
      { place: "IIM Ahmedabad", detail: "Management in Creative Businesses · Strategy & scale", years: "2026",
        full: "Indian Institute of Management Ahmedabad", credential: "Management in Creative Businesses, Creative & Cultural Business Programme (CCBP)",
        notes: ["Mentored by Prof. Amit Karna", "CreativeOS concept selected by IIMA Ventures"] },
      { place: "Thapar Institute", detail: "Mechanical Engineering · Logic & systems", years: "2014–2018",
        full: "Thapar Institute of Engineering & Technology", credential: "Bachelor of Technology, Mechanical Engineering", notes: [] },
      { place: "Prayag Sangeet Samiti", detail: "B.A. Hindustani Classical Music · Emotion & expression", years: "2012",
        full: "Prayag Sangeet Samiti", credential: "Bachelor of Arts, Hindustani Classical Music",
        notes: ["Five-year programme", "First Division with Distinction"] }
    ],
    // learning that is not a qualification: a card after the books
    internet: {
      title: "The internet was my other university.",
      text: "Some of my best teachers never knew they were teaching me. From Unreal Engine and interface design to cinematography and AI, I owe much of my practical education to the people who shared what they knew online. Thank you, YouTube, Discord, Substack and the countless independent creators who made learning accessible.",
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
      { t: "Thinking through making.", b: "I understand ideas better when I can make something out of them. A prototype is often my way of asking a question. The joy is in discovering something I hadn't anticipated when I began." },
      { t: "Finding the missing dot.", b: "I enjoy finding connections between things that seemingly have nothing to do with each other. Sometimes the answer isn't a new invention. It's a relationship between things that already exist, which nobody has thought to connect." },
      { t: "The business of beautiful ideas.", b: "Shakespeare was a shareholder. Michelangelo worked on commission. Art and commerce have been sharing a room for centuries. I believe entrepreneurship is about creating value worth sharing: the more meaningful the problem we solve, the greater the opportunity." },
      { t: "Making possibilities tangible.", b: "I like making the future a little less hypothetical. A film, a prototype or a working business model can move a conversation further than a hundred slides. Although, admittedly, I do enjoy making those slides." }
    ],
    mentorsTitle: "People who shaped my thinking.",
    mentors: ["Prof. Amit Karna", "Aanchal Jain", "Nitin Saluja", "Chitra Malik", "Megha", "Marc"]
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
    title: "Films from the studio.",
    sub: "Work from the AI film studio at ShopOS, where I'm Senior Creative Lead, and from the years before it: brand films, CGI and virtual worlds. I shape the story and the look. Teams of artists, editors and technologists make the frames, and the credit is theirs.",
    sections: [
      { id: "hybrid", n: "01", label: "Hybrid film",
        title: "Real people. Generated worlds.",
        body: "We shoot the cast on a green stage, then generate the world around them. The performance stays human.",
        items: [
          { id: "party", title: "Fashion party film", tag: "Set to screen · 0:51",
            caption: "Shot on a green stage with one sofa. It became a penthouse party, fireworks and all." },
          { id: "earbuds", title: "Earbuds launch film", tag: "Live action + AI moments · 0:50",
            caption: "Filmed on real streets. Then a choir appears on cue and a man flies through the clouds." }
        ] },
      { id: "vfx", n: "02", label: "AI execution + VFX",
        title: "Your shoot. Our impossible parts.",
        body: "The agency runs the shoot and we plug in as the AI virtual production team: set design, plate replacement and VFX.",
        items: [
          { id: "footwear", title: "Celebrity footwear campaign", tag: "Original to AI VFX · 1:31",
            caption: "A palace that was never built, for a campaign that very much was." }
        ] },
      { id: "generated", n: "03", label: "Fully generated",
        title: "No camera. No set.",
        body: "Everything on screen is generated. The hard part is keeping the same people and the same world, shot after shot.",
        items: [
          { id: "menswear", title: "Festive menswear film", tag: "Brand film · 1:03",
            caption: "A festive homecoming film, made without a camera or a set." },
          { id: "music", title: "Music video", tag: "Full song · 3:21",
            caption: "Over three minutes with recurring leads and dancers who stay themselves from start to finish." },
          { id: "previz", title: "Action previz", tag: "Previz · 0:33",
            caption: "An underground cage fight, blocked and cut before anyone books a stunt team." }
        ] },
      { id: "dramas", n: "04", label: "AI dramas",
        title: "Series made for phones.",
        body: "Vertical micro-dramas, about forty episodes a series, with the same faces in every episode.",
        items: [
          { id: "empire", title: "Empire of Shadows", tag: "Power drama · 41 episodes",
            caption: "A power drama told in 41 short vertical episodes." },
          { id: "phoenix", title: "Phoenix vs Serpent", tag: "Fantasy · 40 episodes",
            caption: "A fantasy face-off across 40 episodes, with the same cast holding steady throughout." },
          { id: "witch", title: "The White Witch of Valeron", tag: "Fairytale fantasy · 40 episodes",
            caption: "A fairytale in 40 parts, each one sized for a phone screen." }
        ] },
      { id: "brands", n: "05", label: "Brand films", own: true,
        title: "Made for brands.",
        body: "Launch films, product stories and social cuts for fashion, fragrance, finance and technology brands.",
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
          { vid: "sp-sloosh-micro-drama", title: "Sloosh", tag: "Micro-drama launch" }
        ] },
      { id: "ai", n: "06", label: "AI films", own: true,
        title: "More from the AI studio.",
        body: "Brand films, launch promos and fashion films made with generative tools.",
        items: [
          { vid: "ai-vh", title: "Van Heusen", link: "case-studies/van-heusen.html" },
          { vid: "ai-rhea", title: "Rhea", tag: "AI film" },
          { vid: "ai-prime-day", title: "10th Prime Day" },
          { vid: "ai-fodl-01", title: "AI film", tag: "01" },
          { vid: "ai-fodl-abluka", title: "Abluka", tag: "AI film" },
          { vid: "ai-cee", title: "AI film", tag: "02" },
          { vid: "ai-fashion-01", title: "Fashion film" },
          { vid: "ai-promo-02", title: "Promo" }
        ] },
      { id: "product", n: "07", label: "Product films", own: true,
        title: "One object, all the attention.",
        body: "Short product films for fashion, fragrance and drinks: built around a single object and a single idea.",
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
          { vid: "best-fibo", title: "FIBO", tag: "Ad" },
          { vid: "glucon-dance", title: "Glucon-D", tag: "Energy for dance" },
          { vid: "glucon-parents", title: "Glucon-D", tag: "Energy for parents" },
          { vid: "glucon-commute", title: "Glucon-D", tag: "Energy for the commute" },
          { vid: "glucon-cycling", title: "Glucon-D", tag: "Energy for cycling" }
        ] },
      { id: "cgi", n: "08", label: "CGI", own: true,
        title: "Products where they couldn't be.",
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
          { vid: "cgi-export-connect", title: "Export Connect 2024" },
          { vid: "cgi-suroskie-2", title: "Suroskie" },
          { vid: "cgi-suroskie-oil", title: "Suroskie", tag: "Oil" },
          { vid: "cgi-mobile-case", title: "Phone case" }
        ] },
      { id: "worlds", n: "09", label: "Worlds and simulations", own: true,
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
