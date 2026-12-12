/* Imagined by Akshaan: site copy. Words only; layout lives elsewhere.
   The home page follows Akshaan's unified wireframe (V21) section for section, including every line Cue says.
   Case studies, the Lab and the 404 page are generated from the same wireframe by tools/import_wireframe.py.
   See `notes` before publishing. */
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

  // the loading word: its first letter keeps changing typeface until the page is ready
  loader: { word: "Akshaan" },

  nav: [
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

  // Cue, the chrome orb, is the wireframe's narrator. These are its only lines: one per section, each about that section.
  buddy: {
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
    // click Cue and it turns round in 3D into the next outfit. Each one is a part of Akshaan's work. It says nothing new.
    outfits: [
      { id: "phones", look: "happy" }, { id: "beret", look: "wink" }, { id: "headset", look: "surprised" },
      { id: "hardhat", look: "smug" }, { id: "goggles", look: "starry" }, { id: "gradcap", look: "shy" }, { id: "none", look: "normal" }
    ]
  },

  hero: {
    eyebrow: "Imagined by Akshaan / 2026",
    hello: ["Hello,", "I'm Akshaan."],
    rolePrefix: "I'm",
    roles: ["a creative scientist.", "a storyteller.", "a filmmaker.", "a creative technologist.", "an AI-native builder.", "a creative business leader."],
    roleNext: "Next identity",
    rolePause: "Pause rotation",
    rolePlay: "Play rotation",
    ctaPrimary: "Explore my work",
    ctaSecondary: "Download CV",
    scroll: "Scroll to get acquainted"
  },

  // Editorial introduction. [[key|phrase]] marks a phrase that carries a small inline artefact (see ART in js/app.js).
  intro: {
    paragraphs: [
      "For over [[years|8 years]], I've turned complex ideas into stories, directed films, built creative businesses and led multidisciplinary teams across AI, AR and VR.",
      "A B.A. in [[music|Hindustani Classical Music]], a B.E. in Mechanical Engineering from [[thapar|Thapar]], and Management in Creative Businesses at [[iima|IIM Ahmedabad]]. An unusual combination. Surprisingly useful.",
      "Music taught me emotion. Engineering taught me systems. Entrepreneurship taught me that both need to make commercial sense.",
      "I've built a creative business from scratch and worked with global brands. I still write scripts, direct films and [[filmnodes|build workflows]]. Leadership hasn't cured me of being particular about the edit.",
      "We're entering a [[renaissance|creative renaissance]]. AI has democratised execution, not imagination. Taste and judgment matter more than ever.",
      "Culture is the moat. Creative businesses are emotional businesses. In the age of AI, I try to create rooms where people enter [[teamflow|flow]] and do the best work of their lives.",
      "I lead with curiosity, high standards and the audacity to own business outcomes. I dislike borrowed opinions and mediocre ideas wearing expensive presentations."
    ],
    closing: ["I take the work seriously.", "Myself, considerably less so."],
    transition: "Enough about me. Here's what I actually do."
  },

  shopos: {
    label: "ShopOS",
    title: "Currently, at ShopOS.",
    company: "A $20M-funded AI-native creative and commerce technology startup, backed by Binny Bansal's 3STATE Ventures.",
    role: "Senior Creative Lead · 2026–Present",
    paragraphs: [
      "I work with enterprise brands to figure out what AI can actually do for their [[strategy|business.]]",
      "I direct [[films|generative and hybrid films]], build [[nodes|multimodal and agentic workflows]], and explore how to codify taste without losing the human touch.",
      "I help teams move from one-off campaigns to scalable creative systems, hyper-personalisation and [[system|BrandOS]].",
      "I also own the commercial conversation — from understanding a client's problem to shaping the proposal and leading execution."
    ],
    aside: "AI has made production faster. Getting everyone to agree on the brief remains a human problem.",
    cta: "Explore selected engagements"
  },

  brands: {
    label: "Brands",
    title: "Different brands. Different worlds.",
    kicker: "Brands, agencies & collaborators",
    caption: "Selected engagements and collaborations across my career.",
    // two rows that drift sideways; a name with `href` opens its case study
    rows: [
      [{ name: "Van Heusen", href: "case-studies/van-heusen.html" }, { name: "Kookaburra", href: "case-studies/kookaburra.html" }, { name: "BMW" }, { name: "Porsche" }, { name: "Samsung" },
        { name: "SHEIN", href: "case-studies/shein.html" }, { name: "Mothercare" }, { name: "Dabur" }, { name: "Rediffusion" }, { name: "WLDD" }, { name: "One Hand Clap" }, { name: "Amazon Basics" }],
      [{ name: "Indian Oil" }, { name: "Coca-Cola" }, { name: "CRED" }, { name: "L'Oréal" }, { name: "PwC" }, { name: "Accenture" }, { name: "Saudi Ministry of Investment" },
        { name: "Emami" }, { name: "Schbang" }, { name: "RX Global" }, { name: "Swarovski" }]
    ]
  },

  reel: {
    label: "Films",
    title: "Enough talking. Roll the films.",
    play: "Play showreel",
    note: "Optional playback. Sound starts only when you press play.",
    cta: "Explore all films",
    // four homepage films, one per category: id is the key in media.js
    items: [
      { id: "menswear", kind: "Generative AI", title: "Festive menswear film", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Fully generated. No camera, no set." },
      { id: "party", kind: "Brand films", title: "Fashion party film", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Green-stage shoot, generated world." },
      { id: "empire", kind: "Fiction & storytelling", title: "Empire of Shadows", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "AI micro-drama, 41 vertical episodes." },
      { id: "footwear", kind: "Hybrid production", title: "Celebrity footwear campaign", brand: "ShopOS studio", year: "2026", role: "Creative lead", method: "Agency shoot, AI set design and VFX." }
    ]
  },

  cases: {
    label: "Cases",
    title: "Good stories. Better outcomes.",
    lead: "I start with the problem, not the medium. A few selected projects; the full collection is one click away.",
    cta: "Explore all case studies",
    items: [
      { id: "fizzy-goblet", client: "Fizzy Goblet / ShopOS", title: "A castle without the cost.", stat: "3.8M views · 85% reported cost reduction" },
      { id: "van-heusen", client: "Van Heusen / Aditya Birla Group", title: "One of our largest AI campaigns.", stat: "12,476 personalised films · 3 festivals" },
      { id: "diljit-dosanjh", client: "BMW JOYTOWN / Diljit Dosanjh", title: "Live edits. Real-time artist storytelling.", stat: "Artist BTS · Live reels · Two days" },
      { id: "gail-fire-simulation", client: "GAIL / ONGC", title: "Making dangerous situations safe to experience.", stat: "Industry 4.0 · VR · Safety training" }
    ]
  },

  career: {
    label: "Career",
    title: "A career with a few plot twists.",
    items: [
      { id: "shopos", company: "ShopOS", dates: "2026–Present", role: "Senior Creative Lead", poster: "The Future Is Now",
        summary: "Enterprise AI, 29-member team, BrandOS.", tagline: "The future arrived. It needed a pitch deck." },
      { id: "creatiwe", company: "Creatiwe Global", dates: "2022–2025", role: "Co-Founder & Creative Marketing Head", poster: "The Founder",
        summary: "₹2 Cr annual revenue; 25 core team members; 250+ specialists; 120+ programmes; 150M+ cumulative views.", tagline: "Seventeen departments. One phone number." },
      { id: "metabloqs", company: "Metabloqs", dates: "2021–2022", role: "Creative Head", poster: "A World Beyond",
        summary: "Product narratives and investor communication supporting CHF 1.25M fundraising.", tagline: "Explaining imaginary worlds to very real investors." },
      { id: "immersio", company: "Immersio Labs", dates: "2020", role: "Experiential Marketing Lead", poster: "Reality, Extended",
        summary: "AR/VR for Samsung and Indian Oil.", tagline: "Reality was apparently not enough." },
      { id: "fork", company: "Fork Media", dates: "2018–2020", role: "Head of Fiction Content", poster: "Lights. Camera. Deadline.",
        summary: "100+ fiction and branded films across digital media brands.", tagline: "Plot twists were easier than production schedules." },
      { id: "mirchi", company: "Radio Mirchi", dates: "2018", role: "Content Creator / Digital Intern", poster: "On Air",
        summary: "Early digital content and storytelling.", tagline: "It started with a microphone." }
    ]
  },

  education: {
    title: "An unusual education.",
    closing: "Apparently, it all connects.",
    items: [
      { id: "iima", place: "IIM Ahmedabad", years: "2026", degree: "Management in Creative Businesses", theme: "Strategy & scale",
        detail: "Prof. Amit Karna; CreativeOS concept." },
      { id: "thapar", place: "Thapar Institute", years: "2014–2018", degree: "Mechanical Engineering", theme: "Logic & systems",
        detail: "Theatre, TEDx, cultural festivals." },
      { id: "prayag", place: "Prayag Sangeet Samiti", years: "2012", degree: "B.A. Hindustani Classical Music", theme: "Emotion & expression",
        detail: "First Division with Distinction." }
    ]
  },

  lab: {
    label: "Lab",
    title: "Different disciplines. Connected thinking.",
    centre: "Creative Scientist",
    nodes: ["Music", "Engineering", "Technology", "Business", "Cinema", "Culture"],
    lead: "Good taste. Better systems. Human intelligence.",
    cards: [
      { id: "creativeos", title: "CreativeOS", sub: "Operating model innovation", blurb: "Concept: brand memory, creative pods and tokenised capacity." },
      { id: "workflows", title: "AI workflows", sub: "Applied creative intelligence", blurb: "ComfyUI graphs, Python, APIs and agentic demos." },
      { id: "taste", title: "Codifying taste", sub: "Human judgment in machine systems", blurb: "Human-in-the-loop evaluation and standards." },
      { id: "culture", title: "Creative culture", sub: "High-performing human teams", blurb: "Team sessions, experimentation and flow." }
    ],
    open: {
      kicker: "Open Lab / Work in progress",
      title: "Problems I'm currently losing sleep over.",
      copy: "Explore active experiments, follow the thinking, and propose a contribution. First up: computational geometry for Jaipur Rugs.",
      cta: "Enter the Lab"
    }
  },

  about: {
    label: "About",
    title: "Not everything needs a business model.",
    mentorsTitle: "People who shaped my thinking.",
    mentors: ["Prof. Amit Karna", "Aanchal Jain", "Nitin Saluja", "Chitra Malik", "Megha", "Marc"]
  },

  contact: {
    label: "Contact",
    title: "Curious about what comes next.",
    copy: "I'm interested in ambitious problems, meaningful stories and organisations that believe creativity and technology can change how businesses work.",
    line: "Let's make something interesting.",
    cta: "Get in touch",
    cv: "Download CV",
    outro: "The next chapter might be with you. Shall we talk?"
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
    "1. Copy, order and Cue's lines on the home page are the unified wireframe (V21) verbatim. Case studies, Lab and 404 are generated from it; edit the wireframe and re-run tools/import_wireframe.py, or edit the generated HTML.",
    "2. ShopOS: '$20M-funded ... backed by Binny Bansal's 3STATE Ventures' is from the wireframe and CV. Confirm it may be stated publicly.",
    "3. The CV at assets/Akshaan_CV.pdf was taken from inside the wireframe file. It shows a date of birth and a phone number: swap in a version without them if they should not be public.",
    "4. Brand rows use typeset names, not logos. Swap in official logos once permission is confirmed. The list (including agencies and collaborators) is the wireframe's.",
    "5. Home films: titles match the ShopOS showcase labels; role reads 'Creative lead'. The wireframe asks for 'Project / exact role': confirm the role, brand and year on each.",
    "6. Home case cards: Fizzy Goblet and Van Heusen use a film still; BMW JOYTOWN and GAIL / ONGC are typographic until real artefacts are supplied.",
    "7. Case study pages keep every figure and caveat from the wireframe, including its own 'to be confirmed' notes. Boxes marked + are media the wireframe says is still pending.",
    "8. The Fizzy Goblet case study names the celebrity, as the wireframe does. Confirm likeness and client clearance before publishing.",
    "9. Career posters are typographic. The brief asks for posters featuring Akshaan as protagonist; replace when the artwork exists.",
    "10. About: Music & guitar, Golden retriever and College memories are empty slots waiting for real photos. Mentors show initials until portraits, full names and permissions are confirmed.",
    "11. Thapar and IIM Ahmedabad inline artefacts are illustrations (a gear blueprint, a brick arch), not the official logos.",
    "12. Films page (films.html) is not in the wireframe, which marks the film library as a concept. It keeps the earlier ShopOS studio copy; Cue reuses its Films and closing lines there.",
    "13. Voice: four candidate voices are recorded for the home page lines so one can be chosen (voice/lines.json). Lines on case study and Lab pages show captions only until the voice is picked."
  ].join("\n")
};
