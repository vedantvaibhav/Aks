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
    // A look can have lines of its own: another opener (a line break puts the rest on a second line) and its own
    // quips for a click. The Jobs look turns into its next version on each click (cap, dark glasses, white earphones, an apple,
    // a mortarboard). The jokes are Cue's, in its own voice: nods to things he said, not quotations.
    looks: {
      jobs: {
        // He does not introduce himself as Cue, and has no line of his own on the first screen: he waits there for a click.
        intro: ["This is Akshaan. A creative scientist, among other things."],
        lines: { hero: "" },
        quips: [
          "One more thing. Actually, that was it.",
          "Stay hungry. Stay foolish. Stay on this page a little longer.",
          "This portfolio has no headphone jack. Courage.",
          "You're scrolling it wrong.",
          "It just works. Mostly. He's still adjusting a pixel.",
          "Think different. He did. Look at his degrees.",
          "Insanely great? He'd settle for hired.",
          "A thousand songs in your pocket. A thousand films in his Drive.",
          "Real artists ship. This one also makes the slides.",
          "I only own one outfit. It's the turtleneck.",
          "Here's to the crazy ones. He has three degrees to prove it.",
          "Design is how it works. I'm how it talks."
        ]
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
    //   text    *stars* mark a phrase for a hand-drawn loop (or an underline if it is long); ~tildes~ always underline;
    //           a blank line (\n\n) starts a new line of its own within the same paragraph
    //   record  rows that join the list on the right while this paragraph is read
    //   wear    what Cue puts on for it: phones, beret, headset, hardhat, goggles, gradcap or none
    //   look    Cue's face while it is read: neutral, welcome, amused, skeptical, contemplative, delighted, deadpan,
    //           surprised, proud, affectionate, confused or playful
    story: [
      { text: "Over the past eight years, I’ve directed films, built *AR and VR* experiences, and led creative teams working with *AI*.\n\nI’m happiest when an idea becomes something you can watch, try, or hold.",
        look: "welcome", wear: "none", record: [{ label: "Years telling stories", value: "8+" }, { label: "Fiction and branded films", value: "100+" }] },
      { text: "I earned a B.A. in Hindustani Classical Music and a B.Tech. in Mechanical Engineering from Thapar University. Running a creative business made me curious about what it takes to grow one, so I went to *IIM Ahmedabad* to study management in creative businesses.",
        look: "contemplative", wear: "gradcap", record: [{ label: "Disciplines studied", value: "3" }] },
      { text: "I co-founded *Creatiwe Global* and built it from scratch. At ShopOS, I bring in enterprise projects and lead them from the first conversation to launch. I still write scripts, direct films, and get particular about the edit.",
        look: "proud", wear: "hardhat", record: [{ label: "Views on Creatiwe campaigns", value: "150M+" }, { label: "Programmes delivered at Creatiwe", value: "120+" }, { label: "Creative assets a day, at peak", value: "2,000" }, { label: "Individualised ads at ShopOS", value: "15k" }] },
      { text: "Creative businesses are emotional businesses. In the age of AI, I try to create rooms where people enter flow and do the best work of their lives.\n\n*Culture is the moat.*",
        look: "affectionate", wear: "none", record: [{ label: "People on the ShopOS creative team", value: "29" }] }
    ]
  },

  // 02 ShopOS: the ring holds the ShopOS work; the words below it are the wireframe's
  carousel: {
    name: "ShopOS",
    items: [
      { id: "shopos", name: "ShopOS", status: "Now",
        blurb: "An AI-native operating system for e-commerce brands, backed by Binny Bansal.", meta: "", href: "",
        about: "A look inside ShopOS, from the first pitch to the final frame." },      // the caption under the film, in place of the name
    ],
    // what ShopOS is, under its name; then who backs it (no fund name, no revenue figures)
    tagline: "An AI-native operating system for e-commerce brands.",
    backing: "Backed by Binny Bansal (Flipkart co-founder) · $20 million raised",
    title: "Building a creative business inside an AI company.",
    focus: "I bring enterprise projects into ShopOS and lead them from the first pitch to the final frame. Some briefs need a film. Others need a workflow the team can run again tomorrow.",
    pill: "Senior Creative Lead",
    // figures under the copy. Each shows only once `approved` is true: Akshaan confirms scope, as-of date and permission.
    metrics: [
      { value: "2,000", label: "Creative assets a day, at peak", approved: true },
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
      // `heading` is the approved headline, `line` one sentence on what was made (17 December 2026).
      { brand: "Fizzy Goblet", vid: "ai-jutti", hold: 1400, heading: "Bebo × AI", line: "We shot Kareena Kapoor Khan on green screen and built the world around her in post." },
      // a short silent loop cut from the JOYTOWN aftermovie, Diljit first; the backstage opening shot is still to come
      { brand: "Diljit × BMW", loop: "joytown-dial", heading: "Diljit live. The edit was live, too.", line: "From backstage to the stage, we made social cuts as BMW JOYTOWN unfolded.", link: "case-studies/diljit-dosanjh.html", linkText: "See the JOYTOWN case study ↗" },
      { brand: "Van Heusen", vid: "ai-rhea", loop: "onam-dial", badge: true, heading: "12,476 AI films for Aditya Birla Group.", line: "A nationwide Van Heusen Innerwear campaign across Onam, Durga Puja and Diwali." },
      { brand: "Glucon-D", vid: "glucon-dance", loop: "glucon-summer-dial", loopAudio: true, heading: "Four TVCs. Several languages. One Glucon-D summer.", line: "Four films for four everyday ways to feel the summer heat." },
      { brand: "Teachmint", vid: "teachmint-x", loop: "teachmint-dial", heading: "A smartboard. Eight films. A sales toolkit.", line: "Two days on set yielded feature-led films that sales partners could show schools." },
      { brand: "GAIL", vid: "gail-fire", loop: "gail-dial", heading: "The fire drill had a fire. In VR.", line: "A VR drill lets teams practise the decisions they’d make in a real emergency." },
      { brand: "Coke Zero Zero", vid: "sp-coke-zero-zero", heading: "We launched Coke Zero Zero drinking a Diet Coke.", line: "A launch package of 3D product films, AI video and stills built for social." },
      { brand: "BMW", loop: "bmw-render-dial", heading: "BMW went for a drive. In Blender.", line: "See how Blender renders were composited into finished BMW campaign imagery.", link: "case-studies/bmw-official-renders.html#visual", linkText: "See the render breakdown ↗" }
    ]
  },

  clients: {
    kicker: "Brands",
    label: "Brands, agencies & collaborators",
    caption: "Selected engagements and collaborations across my career.",
    // the grid shows twelve at a time and the rest come round; the owner's first seven lead (14 December 2026)
    rows: [
      ["Indian Oil", "BMW", "WLDD", "CRED", "Van Heusen", "Porsche", "Mothercare", "Dabur", "Samsung", "PwC", "Kookaburra", "SHEIN"],
      ["Saudi Ministry of Investment", "Rediffusion", "One Hand Clap", "Amazon Basics", "Prime Video", "L'Oréal", "Suroskie", "Emami", "Schbang", "RX Global", "StoryTV"],
      // added in the final round (17 December 2026)
      ["Teachmint", "Airbnb", "Paragon", "Sensodyne", "Narayana Health", "Narayana Health Insurance", "Ajmal Perfumes"]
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
      // `title` is the case page's own headline; `line` says in a sentence what was made (17 December 2026)
      { id: "van-heusen", brand: "Van Heusen", title: "12,476 AI films for Aditya Birla Group.", line: "A nationwide Van Heusen Innerwear campaign across Onam, Durga Puja and Diwali." },
      { id: "glucon-d", brand: "Glucon-D", title: "Four TVCs, several languages, one summer for Glucon-D.", line: "Four films for four everyday ways to feel the summer heat." },
      { id: "fizzy-goblet", brand: "Fizzy Goblet", title: "Bebo × AI", line: "We shot Kareena Kapoor Khan on green screen and built the world around her in post." },
      { id: "gail-fire-simulation", brand: "GAIL / ONGC", title: "Rehearsing a plant fire before it happens.", line: "A VR drill lets teams practise the decisions they’d make in a real emergency." },
      { id: "kookaburra", brand: "Kookaburra India", title: "A game plan for Kookaburra in India.", line: "An ongoing engagement linking product strategy, online commerce and athlete-led storytelling for India." },
      { id: "bmw-official-renders", brand: "BMW India", title: "From Blender viewport to BMW campaign.", line: "See how Blender renders were composited into finished BMW campaign imagery." }
    ]
  },

  // 06 Career: the chapter carousel, most recent first, then education
  chapters: {
    kicker: "Career",
    title: "My career at a glance.",
    // logo: a small mark beside the company name (ink: true draws a white mark in ink). The picture or film for each job
    // is in media.js → chapters, in the same order.
    items: [
      { n: "01", poster: "The Second Renaissance", place: "ShopOS", role: "Senior Creative Lead", years: "Jul 2026–Present",
        logo: "assets/shopos-mark.svg", ink: true,
        quote: "The future arrived. It needed a pitch deck.",
        caption: "I build enterprise creative projects from the first conversation through production, across brand films, AI workflows and commerce content." },
      { n: "02", poster: "The Founder", place: "Creatiwe Global", role: "Founder & Creative Director", years: "Jul 2022–Oct 2025",
        logo: "assets/brands/creatiwe-mark.webp",
        quote: "We built a team that could shoot a film or build a world.",
        caption: "Led client engagements from discovery and pitch through creative strategy and delivery, translating complex briefs into brand films, CGI and immersive AR and VR experiences." },
      { n: "03", poster: "World 2.0", place: "Metabloqs", role: "Creative Head", years: "Jan 2021–Jun 2022",
        quote: "Explaining imaginary worlds to very real investors.",
        caption: "I led creative for a virtual world and helped brands see what they could build inside it." },
      { n: "04", poster: "Reality, Extended", place: "Immersio Labs", role: "Experiential Marketing Lead", years: "Mar 2020–Nov 2020",
        logo: "assets/brands/immersio-labs.webp",
        quote: "Reality was apparently not enough.",
        caption: "I developed AR and VR experiences for brands including Indian Oil and Samsung." },
      { n: "05", place: "Fork Media Group", role: "Head of Fiction Content", years: "Oct 2018–Jan 2020",
        quote: "Plot twists were easier than production schedules.",
        caption: "I led fiction and branded film production across Fork Media’s digital publishing network." },
      { n: "06", poster: "On Air", place: "Radio Mirchi", role: "Content Creator / Digital Intern", years: "Jul 2018–Sep 2018",
        logo: "assets/brands/radio-mirchi.png",
        quote: "The first brief came with a microphone.",
        caption: "At Mirchi, I learned to make digital content for an audience that could tune out in seconds." }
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
      text: "Thank you to every creator who taught me without knowing it.",
      // the six places he learned, shown as marks under the note (logos in media.js → learning)
      marks: ["YouTube", "Discord", "Wikipedia", "Substack", "Blender", "Unreal Engine"],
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
    mentorsTitle: "People who shaped my thinking.",
    mentorsIntro: "What mentors, collaborators and clients said about working with Akshaan. Written comments are first-person paraphrases.",
    // The order is the reading order: strategy and client delivery first, Nawazuddin's clip in the middle.
    // topic: the small label over the words. square: a larger square photograph. brandFace: no portrait, so the client's mark.
    mentors: [
      { name: "Prof. Amit Karna", role: "Professor of Strategy and Dean of Alumni & External Relations, IIM Ahmedabad",
        topic: "Strategy & leadership", square: true, photoAlt: "Prof. Amit Karna and Akshaan together at IIM Ahmedabad",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "I’ve seen Akshaan spot opportunities, connect the dots and bring structure to creative work. He leads with empathy.",
        note: "Prof. Karna mentored me at IIM Ahmedabad while I was working through the business behind CreativeOS. I took the questions from those conversations back into the way I build." },
      { name: "Chitra Malik", role: "Van Heusen Innerwear",
        topic: "Client delivery & teamwork", brandFace: "assets/brands/van-heusen.png", brandAlt: "Van Heusen",
        testimonial: "I loved the AI film. I still can’t believe Akshaan and the team pulled it off in three days." },
      { name: "Marc-André Schauwecker", role: "President, Swiss Association of MBAs",
        topic: "Storytelling & client relationships",
        logo: "assets/brands/swissmbas.png", logoAlt: "Swiss Association of MBAs",
        testimonial: "I liked how Akshaan made complex ideas easy for clients to picture. The way he told the story in a pitch helped us build those relationships." },
      { name: "Nawazuddin Siddiqui", role: "Actor", topic: "Filmmaking", video: true, quote: "बहुत बढ़िया है यार", lang: "hi" },
      { name: "Anchal Jain", role: "Co-chair, IIM Ahmedabad CCBP · Founding partner, Val-More Action Advisory",
        topic: "Creative judgment with AI",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "I’m sceptical of AI, but I loved Akshaan’s films. He knows where the technology helps the story, and he carries that judgment from the first idea to the final cut." },
      { name: "Megha Schauwecker", role: "Co-founder, Metabloqs",
        topic: "Commitment",
        logo: "assets/brands/metabloqs.png", logoAlt: "Metabloqs",
        testimonial: "When Akshaan commits to something, I know he’ll see it through." },
      { name: "Nitin Saluja", role: "Government & Public Affairs, LEGO APAC",
        topic: "Originality",
        logo: "assets/brands/lego.svg", logoAlt: "LEGO",
        testimonial: "I loved Akshaan’s ideas, especially the unexpected directions he took them in." }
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
    sub: "Work from the AI film studio at ShopOS, where I'm Senior Creative Lead, and from the years before it: brand films, CGI and virtual worlds. I shape the story and the look. Teams of artists, editors and technologists make the frames, and the credit is theirs.",
    sections: [
      { id: "brands", n: "01", label: "Brand films", own: true,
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
      { id: "ai", n: "02", label: "AI films", own: true,
        title: "More from the AI studio.",
        body: "Brand films, launch promos and fashion films made with generative tools.",
        items: [
          { vid: "ai-vh", title: "Van Heusen", link: "case-studies/van-heusen.html" },
          { vid: "ai-jutti", title: "Fizzy Goblet", tag: "Festive jutti film", link: "case-studies/fizzy-goblet.html" },
          { vid: "ai-rhea", title: "Rhea", tag: "AI film" },
          { vid: "ai-prime-day", title: "10th Prime Day" },
          { vid: "ai-fodl-01", title: "AI film", tag: "01" },
          { vid: "ai-fodl-abluka", title: "Abluka", tag: "AI film" },
          { vid: "ai-cee", title: "AI film", tag: "02" },
          { vid: "ai-fashion-01", title: "Fashion film" },
          { vid: "ai-promo-02", title: "Promo" }
        ] },
      { id: "product", n: "03", label: "Product films", own: true,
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
      { id: "cgi", n: "04", label: "CGI", own: true,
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
      { id: "worlds", n: "05", label: "Worlds and simulations", own: true,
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
