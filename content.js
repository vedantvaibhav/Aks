/* Imagined by Akshaan: site copy. Words only; layout lives elsewhere.
   Copy follows the designer brief (Imagined_by_Akshaan_Designer_Brief) and Akshaan's CV. See `notes` before publishing. */
window.CONTENT = {
  person: {
    name: "Akshaan Kumar",
    short: "Akshaan",
    email: "hello.akshaan@gmail.com",
    linkedin: "https://www.linkedin.com/in/akshaancreatiwe/",
    location: "HSR, Bangalore",
    domain: "imaginedbyakshaan.com",
    cv: ""   // path to the CV PDF, e.g. "assets/Akshaan_Kumar_CV.pdf". While empty, "Download CV" opens an email asking for it.
  },

  meta: {
    title: "Imagined by Akshaan | Akshaan Kumar, creative scientist",
    description: "A creative scientist working where storytelling, technology, business and human creativity meet. 8+ years across films, creative businesses and AI. Senior Creative Lead at ShopOS, Bengaluru."
  },

  // the loading word: its first letter keeps changing typeface until the page is ready
  loader: { word: "Akshaan" },

  nav: [
    { label: "Films", href: "films.html" },
    { label: "Case Studies", href: "index.html#cases" },
    { label: "Lab", href: "index.html#lab" },
    { label: "About", href: "index.html#career" },
    { label: "CV", cv: true }
  ],

  // Cue, the chrome orb: one line per chapter. `say` is the caption on the page; the recording may add a breath or an "um".
  buddy: {
    lines: {
      hero: "We tried giving him a conventional job title. It got a little complicated.",
      shopos: "Artificial intelligence arrived. Naturally, he found a way to make more work for himself.",
      brands: "Ah, the logo section. Professionally known as being humble in very good company.",
      films: "For someone who makes films, he's used an impressive number of words so far.",
      cases: "Plot twist. There was a business problem behind all those pretty pictures.",
      career: "His career has undergone more genre changes than a Christopher Nolan film.",
      education: "Three academic disciplines. Apparently, choosing one would have been too straightforward.",
      lab: "Most people have hobbies. He has operating models.",
      life: "Contrary to what the browser history suggests, he does occasionally close his laptop.",
      contact: "Well, that's him. You can now close the tab with considerably more context.",
      filmsPage: "Films, finally. He made these with a studio full of machines. They still needed him.",
      filmsOutro: "That's the screening. No popcorn, I'm afraid. Budget said no."
    },
    callback: "He'll probably redesign this next week.",
    // click Cue and it turns round in 3D into the next outfit, then says the line. Each one is a part of Akshaan's work.
    outfits: [
      { id: "phones", look: "happy", say: "Headphones. He trained in Hindustani classical music, so I'm checking the mix." },
      { id: "beret", look: "wink", say: "A director's beret. A hundred films in, it was this or a megaphone." },
      { id: "headset", look: "surprised", say: "A headset. He built worlds in AR and VR. I mostly bump into things." },
      { id: "hardhat", look: "smug", say: "A hard hat. He's a mechanical engineer, so somebody had to wear one." },
      { id: "goggles", look: "starry", say: "Lab goggles. He's the creative scientist. I handle the safety briefing." },
      { id: "gradcap", look: "shy", say: "A graduation cap. He studied at IIM Ahmedabad. I only audited." },
      { id: "none", look: "normal", say: "Back to plain chrome. Still my best look." }
    ]
  },

  hero: {
    hello: "Hello, I'm Akshaan.",
    tagline: "A creative scientist.",
    place: "HSR, Bangalore.",
    ctaPrimary: "Explore my work",
    ctaSecondary: "Download CV",
    portraitAlt: "Akshaan on a film set, holding a cinema camera"
  },

  // Editorial introduction. [[key|phrase]] marks a phrase that carries a small inline artefact (see ART in js/app.js).
  intro: {
    paragraphs: [
      "For over [[years|8 years]], I've turned complex ideas into compelling stories, [[films|directed films]], built creative businesses and led multidisciplinary teams across [[xr|AI, AR, VR]] and traditional media.",
      "I hold a B.A. in [[music|Hindustani Classical Music]], a B.E. in Mechanical Engineering from [[thapar|Thapar]], and have studied Management in Creative Businesses at [[iima|IIM Ahmedabad]]. An unusual combination on paper. Surprisingly useful in practice.",
      "Music taught me emotion. [[gears|Engineering taught me systems.]] Entrepreneurship taught me that both eventually need to make commercial sense.",
      "Having built a [[network|creative business]] from scratch, I understand both sides of creativity — the art of making something exceptional and the economics of making it sustainable.",
      "I still write scripts, direct films, [[nodes|build workflows]] and obsess over individual frames. Leadership hasn't cured me of being particular about the edit.",
      "I believe we're entering a [[renaissance|creative renaissance]]. AI has democratised execution, not imagination. Taste, judgment and interdisciplinary thinking are becoming more valuable, not less.",
      "[[culture|Culture]] is the moat. Creative businesses are emotional businesses, and in the age of artificial intelligence, emotional intelligence becomes even more valuable.",
      "I try to create rooms where people lose track of time, enter [[flow|flow states]] and produce the best work of their lives.",
      "I lead with curiosity, high creative standards, the courage to own business outcomes and an inconvenient need to understand how everything works.",
      "I dislike borrowed opinions, unnecessary complexity and mediocre ideas wearing expensive presentations."
    ],
    closing: ["I take the work seriously.", "[[me|Myself]], considerably less so."],
    transition: "Anyway, enough about me. Let's look at what I've actually done."
  },

  shopos: {
    label: "Currently building",
    title: "Currently, at ShopOS.",
    role: "Senior Creative Lead · Bengaluru.",
    copy: "At ShopOS, I'm exploring what happens when creativity meets machine intelligence — from generative filmmaking and hyper-personalisation to enterprise transformation and intelligent creative operating systems.",
    metrics: [
      { value: "15,000", label: "Individualised advertisements" },
      { value: "2,000", label: "Creative assets/day at peak" },
      { value: "29", label: "Team members" },
      { value: "67%", label: "Production cost reduction" },
      { value: "75%", label: "Shorter production timelines" },
      { value: "₹1 Cr+", label: "Business in four months" }
    ],
    tags: ["AI-native filmmaking", "Enterprise transformation", "BrandOS", "Creative intelligence"],
    cta: "Explore my work at ShopOS",
    loopCaption: "From the ShopOS studio"
  },

  brands: {
    label: "Some good company",
    title: "Different brands. Different worlds.",
    caption: "Selected engagements across my professional career, companies and collaborations.",
    hint: "Hover or tap a name.",
    // colour is the brand's own; `work` and `via` stay empty where the sources give no specific project (see notes)
    items: [
      { name: "BMW", colour: "#1C69D4", work: "3D visualisation", via: "Creatiwe Global" },
      { name: "LEGO", colour: "#D01012", work: "", via: "Creatiwe Global" },
      { name: "L'Oréal", colour: "#111111", work: "", via: "Metabloqs" },
      { name: "Samsung", colour: "#1428A0", work: "Immersive technology", via: "Immersio Labs" },
      { name: "Porsche", colour: "#B12B28", work: "", via: "" },
      { name: "PwC", colour: "#D04A02", work: "", via: "" },
      { name: "CRED", colour: "#0E0E0E", work: "", via: "ShopOS" },
      { name: "SHEIN", colour: "#222222", work: "Catalogue and lifestyle production at scale", via: "ShopOS" },
      { name: "Prime Video", colour: "#0F79AF", work: "AI-led creative", via: "ShopOS" },
      { name: "Van Heusen", colour: "#1B2A49", work: "AI-powered creative production", via: "ShopOS" },
      { name: "Indian Oil", colour: "#D9541E", work: "AR and VR experiences", via: "Immersio Labs" },
      { name: "Jio", colour: "#0A2885", work: "", via: "" },
      { name: "Dabur", colour: "#0B6B3A", work: "", via: "" },
      { name: "Kookaburra", colour: "#0B7A43", work: "Brand work", via: "Creatiwe Global" },
      { name: "Fizzy Goblet", colour: "#C2326F", work: "Hybrid film with celebrity likeness", via: "ShopOS" },
      { name: "Saudi Ministry", colour: "#006C35", work: "", via: "" }
    ]
  },

  reel: {
    label: "Roll the films",
    title: "Enough talking. Roll the films.",
    play: "Play the showreel",
    note: "Sound starts only when you press play.",
    cta: "Explore all films",
    // four homepage films: id is the key in media.js
    items: [
      { id: "menswear", kind: "Generative AI", title: "Festive menswear film", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Fully generated. No camera, no set." },
      { id: "party", kind: "Brand film", title: "Fashion party film", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Green-stage shoot, generated world." },
      { id: "empire", kind: "Fiction", title: "Empire of Shadows", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "AI micro-drama, 41 vertical episodes." },
      { id: "footwear", kind: "Hybrid production", title: "Celebrity footwear campaign", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Agency shoot, AI set design and VFX." }
    ]
  },

  cases: {
    label: "Making complexity make sense",
    title: "Good stories. Better outcomes.",
    sub: "I start with the problem, not the medium.",
    soon: "Full case study soon",
    items: [
      { id: "van-heusen", client: "Van Heusen / ShopOS", title: "Personalising creativity at scale.",
        blurb: "What changes when an advertisement is made for one viewer at a time, and the system has to make thousands of them.",
        tags: ["Enterprise AI transformation", "Personalisation", "Generative film"] },
      { id: "bmw", client: "BMW / Creatiwe", title: "Enterprise 3D visualisation.", tags: ["Creative technology", "3D"] },
      { id: "metabloqs", client: "Metabloqs", title: "Making complex technology understandable.", tags: ["Investor storytelling", "Product narrative"] },
      { id: "creatiwe", client: "Creatiwe Global", title: "Building a creative business.", tags: ["Commercial leadership", "Entrepreneurship"] },
      { id: "creativeos", client: "CreativeOS", title: "Operating model innovation.", tags: ["Concept, not a shipped platform", "Creative operations"] }
    ]
  },

  career: {
    label: "The plot thickens",
    title: "A career with a few plot twists.",
    hint: "Pick a poster.",
    items: [
      { id: "shopos", company: "ShopOS", dates: "2026–present", role: "Senior Creative Lead", genre: "Science fiction",
        tagline: "The future arrived. It needed a pitch deck.",
        points: ["Enterprise AI", "29-member team", "BrandOS"] },
      { id: "creatiwe", company: "Creatiwe Global", dates: "2022–2025", role: "Co-Founder & Creative Marketing Head", genre: "Entrepreneurial comedy",
        tagline: "Seventeen departments. One phone number.",
        points: ["₹2 Cr annual revenue", "25 core members, 250+ specialist network", "120+ programmes, 150M+ cumulative views"] },
      { id: "metabloqs", company: "Metabloqs", dates: "2021–2022", role: "Creative Head", genre: "Virtual-world adventure",
        tagline: "Explaining imaginary worlds to very real investors.",
        points: ["Brand and product narratives", "Investor communications", "Supporting CHF 1.25M fundraising"] },
      { id: "immersio", company: "Immersio Labs", dates: "2020", role: "Experiential Marketing Lead", genre: "Technology thriller",
        tagline: "Reality was apparently not enough.",
        points: ["AR and VR experiences", "Samsung", "Indian Oil"] },
      { id: "fork", company: "Fork Media", dates: "2018–2020", role: "Head of Fiction Content", genre: "Independent cinema",
        tagline: "Lights. Camera. Deadline.",
        points: ["100+ fiction and branded films", "Mashable, IGN, AskMen", "Hauterfly, Curly Tales"] },
      { id: "mirchi", company: "Radio Mirchi", dates: "2018", role: "Content Creator / Digital Intern", genre: "Coming-of-age",
        tagline: "It started with a microphone.",
        points: ["Early digital content", "Storytelling"] }
    ]
  },

  education: {
    title: "An unusual education",
    closing: "Apparently, it all connects.",
    items: [
      { id: "iima", place: "IIM Ahmedabad", years: "2026", degree: "Management in Creative Businesses", theme: "Strategy and scale",
        detail: "Studied with Prof. Amit Karna, and developed the CreativeOS concept." },
      { id: "thapar", place: "Thapar Institute", years: "2014–2018", degree: "B.E. Mechanical Engineering", theme: "Logic and systems",
        detail: "Engineering by day; theatre, TEDx and cultural festivals the rest of the time." },
      { id: "prayag", place: "Prayag Sangeet Samiti", years: "2012", degree: "B.A. Hindustani Classical Music", theme: "Emotion and expression",
        detail: "First Division with Distinction." }
    ]
  },

  lab: {
    label: "Things I believe. Things I build.",
    title: "Different disciplines. Connected thinking.",
    centre: "Creative Scientist",
    nodes: ["Music", "Engineering", "Technology", "Business", "Cinema", "Culture"],
    accent: "AI has democratised execution. Not imagination.",
    cta: "The Lab opens soon",
    cards: [
      { id: "creativeos", status: "Concept", title: "CreativeOS",
        blurb: "An intent-to-execution concept connecting brand memory, specialised creative pods and tokenised capacity." },
      { id: "workflows", status: "Prototypes", title: "AI workflows",
        blurb: "ComfyUI graphs, Python scripts, APIs and agentic demonstrations." },
      { id: "taste", status: "Practice", title: "Codifying taste",
        blurb: "Repeatable human-in-the-loop evaluation and creative standards." },
      { id: "culture", status: "Practice", title: "Creative culture",
        blurb: "The conditions for flow, experimentation and emotional intelligence in a team." }
    ]
  },

  life: {
    label: "Outside the brief",
    title: "Not everything needs a business model.",
    dog: "Head of employee morale.",
    mentorsTitle: "People who shaped my thinking.",
    mentors: ["Prof. Amit Karna", "Aanchal Jain", "Nitin Saluja", "Chitra Malik", "Megha", "Marc"]
  },

  contact: {
    label: "What's next?",
    title: "Curious about what comes next.",
    copy: "I'm interested in ambitious problems, meaningful stories and organisations that believe creativity and technology can change how businesses work.",
    line: "Let's make something interesting.",
    cta: "Get in touch",
    cv: "Download CV"
  },

  footer: {
    mark: "AK.",
    line: "Imagined by Akshaan."
  },

  films: {
    title: "Films from the studio.",
    sub: "Work from the AI film studio at ShopOS, where I'm Senior Creative Lead. I shape the story and the look. A team of artists, editors and technologists makes the frames, and the credit is theirs.",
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
        ] }
    ]
  },

  notes: [
    "1. Film titles match the ShopOS showcase labels (Fashion party film, Earbuds launch film, etc.). Swap in client-approved names if they exist.",
    "2. Films are credited to the ShopOS studio and Akshaan's role reads 'Creative lead' on the home page. Confirm his exact role on each film, the brand behind each, and whether named team credits should be added.",
    "3. Do not name the Fizzy Goblet celebrity until likeness and client clearance are confirmed. Footwear campaign celebrity also left unnamed.",
    "4. ShopOS metrics (15,000 / 2,000 / 29 / 67% / 75% / ₹1 Cr+) are CV-reported. Verify scope, evidence and permission before publication.",
    "5. 2,000 assets/day is labelled 'at peak' everywhere. Keep it that way.",
    "6. CreativeOS: the CV reports selection at IIM-A Ventures / OpenAI Summer Residency. That wording is held off the page until the exact programme name is verified.",
    "7. Brand wall: LEGO, L'Oréal, Porsche, PwC, CRED, Jio, Dabur and Saudi Ministry have no specific project in the sources, so their reveal shows the employer only, or 'Selected engagement' where the sources give no employer either (Porsche, PwC, Jio, Dabur, Saudi Ministry). Fill in or drop.",
    "8. Brand wall uses typeset names, not logos. Swap in official logos once permission is confirmed.",
    "9. Saudi entry reads 'Saudi Ministry' as in the brief; the earlier blueprint said 'Saudi Ministry of Investment'. Confirm the name.",
    "10. CV spells 'Van Huesen'; the site uses 'Van Heusen'. CV should be corrected.",
    "11. Case study cards are not links yet: the dedicated pages come next. Only Van Heusen has a real visual; the others are typographic until real artefacts are supplied.",
    "12. Career posters are typographic. The brief asks for posters featuring Akshaan as protagonist; replace when the artwork exists.",
    "13. Hero portrait is the on-set photo from the current site. 'Myself, considerably less so' uses the mountain photo. Supply a proper portrait and a genuinely funny photo.",
    "14. Outside the brief: the dog, guitar and college tiles are empty slots waiting for real photos. Mentors show initials until portraits, full names, designations and permissions are confirmed. No testimonials are implied.",
    "15. Thapar and IIM Ahmedabad inline artefacts are illustrations (a gear blueprint, a brick arch), not the official logos. Swap in authorised logos.",
    "16. CV: set person.cv to the PDF path. Until then 'Download CV' opens an email asking for it.",
    "17. CHF 1.25M is always 'supporting' fundraising. Creatiwe ₹2 Cr is annual revenue, not ARR; it stays out of the introduction and appears only in the career detail.",
    "18. Cue's lines are jokes, not facts. Voice is off until the visitor turns it on; captions always show."
  ].join("\n")
};
