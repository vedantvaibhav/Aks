/* Imagined by Akshaan: site copy. Words only; layout lives elsewhere.
   Facts follow Akshaan_CV.pdf and the two blueprints. See `notes` before publishing. */
window.CONTENT = {
  person: {
    name: "Akshaan Kumar",
    short: "Akshaan",
    email: "hello.akshaan@gmail.com",
    linkedin: "https://www.linkedin.com/in/akshaancreatiwe/",
    location: "Bengaluru, India",
    domain: "imaginedbyakshaan.com"
  },

  meta: {
    title: "Imagined by Akshaan | Akshaan Kumar, creative director and creative technologist",
    description: "I imagine films and build the creative systems behind them. 8+ years across storytelling, creative technology and generative AI. Senior Creative Lead at ShopOS, Bengaluru."
  },

  intro: {
    handle: "akshaan@imagined ~ zsh",
    hint: "# best with sound on",
    pkg: "@akshaan/imagine@2026.12.8",
    rows: [
      { k: "creative", v: "Prime Video · SHEIN · BMW · LEGO" },
      { k: "shipped",  v: "100+ films · 15k personalised ads" },
      { k: "systems",  v: "ComfyUI · Python · BrandOS" },
      { k: "status",   v: "Senior Creative Lead · ShopOS" },
      { k: "guide",    v: "Cue · mildly judgemental" },
      { k: "ready",    v: "imaginedbyakshaan.com" }
    ],
    cmd: "npx imagine @akshaan"
  },

  buddy: {
    helloLines: ["Oh, hi! I'm Cue.", "That's Akshaan. He built me to show you around."],
    lines: {
      intro: "He turned his career into an npm package. I just work here.",
      carousel: "Ten projects, five companies. He calls that focused.",
      statement: "Read these slowly. He trained in music, so he cares about pacing.",
      reel: "He directed over a hundred films before AI turned up to help.",
      dial: "Turn the dial. He's very particular about credits.",
      clients: "A lot of logos for someone who started out singing ragas.",
      chapters: "Music, engineering, films, a company, and now AI. He calls it a journey.",
      explore: "Pick a door. They all lead to more of him.",
      outro: "That's the tour. I have no pockets for his card, so email works.",
      films: "Films, finally. He made these with a studio full of machines. They still needed him.",
      filmsOutro: "That's the screening. No popcorn, I'm afraid. Budget said no."
    },
    // click Cue and it spins into the next outfit, then says the line
    outfits: [
      { id: "phones", look: "happy", say: "Headphones. He trained in music, so I'm checking the mix." },
      { id: "shades", look: "smug", say: "Shades. All this chrome gets bright." },
      { id: "beret", look: "wink", say: "A beret. Every director needs one." },
      { id: "none", look: "shy", say: "Back to plain chrome. Still the best look." }
    ]
  },

  hero: {
    hello: "Hello, I'm Akshaan.",
    tagline: "I imagine films and build creative systems.",
    strong: "Eight years of storytelling, creative technology and generative AI, with brands like Prime Video, SHEIN, BMW and LEGO.",
    soft: "Today I'm Senior Creative Lead at ShopOS, after co-founding Creatiwe Global. I trained in Hindustani classical music, then studied engineering at Thapar and management at IIM Ahmedabad.",
    ctaPrimary: "Contact",
    ctaSecondary: "See the work →",
    stats: [
      { label: "Years telling stories", value: "8+" },
      { label: "Cumulative views, Creatiwe campaigns", value: "150M+" },
      { label: "Creative assets a day, at peak", value: "2,000" },
      { label: "Individualised ads at ShopOS", value: "15k" }
    ]
  },

  carousel: {
    kicker: "Shipped & ongoing",
    items: [
      { id: "shopos-films", name: "ShopOS Films", status: "Ongoing",
        blurb: "Hybrid, VFX and fully generated films for brands.",
        meta: "ShopOS, studio work I lead creatively" },
      { id: "ai-dramas", name: "AI Dramas", status: "Shipped",
        blurb: "Vertical micro-dramas. Forty episodes, same faces throughout.",
        meta: "ShopOS, series made for phones" },
      { id: "van-heusen", name: "Van Heusen", status: "Shipped",
        blurb: "Personalisation at scale, one viewer at a time.",
        meta: "ShopOS, personalised ads" },
      { id: "shein", name: "SHEIN", status: "Shipped",
        blurb: "Catalogue and lifestyle production, built to run at scale.",
        meta: "ShopOS, AI production systems" },
      { id: "fizzy-goblet", name: "Fizzy Goblet", status: "Shipped",
        blurb: "A hybrid film with celebrity likeness and careful light.",
        meta: "ShopOS, hybrid filmmaking" },
      { id: "creativeos", name: "CreativeOS", status: "Concept",
        blurb: "An operating model for creative work, from intent to execution.",
        meta: "Concept, IIM-A Ventures / OpenAI Summer Residency" },
      { id: "creatiwe", name: "Creatiwe Global", status: "Shipped",
        blurb: "The creative company I co-founded and grew to ₹2 Cr a year.",
        meta: "Co-Founder, Delhi, 2022-25" },
      { id: "metabloqs", name: "Metabloqs", status: "Shipped",
        blurb: "Brand, identity and product films for a 3D virtual world.",
        meta: "Creative Head, Zurich (remote), 2021-22" },
      { id: "immersio", name: "Immersio Labs", status: "Shipped",
        blurb: "AR and VR experiences for Samsung and Indian Oil.",
        meta: "Experiential Marketing Lead, New Delhi, 2020" },
      { id: "fork-media", name: "Fork Media", status: "Shipped",
        blurb: "100+ fiction and branded films and shows.",
        meta: "Head of Fiction Content, Mumbai, 2018-20" }
    ],
    footStrong: "I make the work, and the system that makes the work.",
    footSoft: "Most of these began as a story. The ones that lasted became a way of working.",
    footCta: "See all work →",
    pill: "Selected at IIM-A Ventures / OpenAI Summer Residency"
  },

  statement: {
    lines: [
      "A story gives an idea meaning.",
      "A system makes it repeatable.",
      "Craft makes it worth paying attention to."
    ],
    cardTitle: "How my mind works",
    cardSub: "The story, the system and the image."
  },

  reel: {
    label: "Play the reel"
  },

  dial: {
    kicker: "Select brand work",
    items: [
      { brand: "Prime Video", line: "AI-led creative, via ShopOS, 2026" },
      { brand: "SHEIN", line: "Catalogue and lifestyle production at scale, via ShopOS, 2026" },
      { brand: "Van Heusen", line: "Personalisation at scale, via ShopOS, 2026" },
      { brand: "CRED", line: "Selected engagement, via ShopOS, 2026" },
      { brand: "Fizzy Goblet", line: "Hybrid film with celebrity likeness, via ShopOS, 2026" },
      { brand: "BMW", line: "3D visualisation, via Creatiwe Global, 2022-25" },
      { brand: "LEGO", line: "Selected engagement, via Creatiwe Global, 2022-25" },
      { brand: "Kookaburra", line: "Brand work, via Creatiwe Global, 2022-25" },
      { brand: "L'Oréal", line: "Selected engagement, via Metabloqs, 2021-22" },
      { brand: "Samsung", line: "AR and VR experiences, via Immersio Labs, 2020" }
    ]
  },

  clients: {
    label: "Brands along the way",
    names: [
      "Prime Video", "SHEIN", "CRED", "Van Heusen", "Fizzy Goblet", "StoryTV",
      "BMW", "LEGO", "Kookaburra", "Jio", "Dabur", "Saudi Ministry of Investment",
      "L'Oréal", "Samsung", "Porsche", "PwC", "Indian Oil",
      "Mashable", "IGN", "AskMen", "Hauterfly", "Curly Tales"
    ]
  },

  chapters: {
    kicker: "Eight chapters",
    items: [
      { n: "01", discipline: "Art", years: "2012", place: "Prayag Sangeet Samiti",
        quote: "Before I built systems, I learned to listen.",
        caption: "B.A. in Hindustani classical music, first division with distinction." },
      { n: "02", discipline: "Engineering", years: "2014-18", place: "Thapar Institute of Engineering & Technology",
        quote: "I learned to ask how things work. Then how they could work differently.",
        caption: "B.E. in mechanical engineering, where I also founded the Thapar Food Festival." },
      { n: "03", discipline: "Storytelling", years: "2018-20", place: "Radio Mirchi, Fork Media Group",
        quote: "Stories became something I could shape with people, images and sound.",
        caption: "Directed and produced 100+ fiction and branded films and shows as Head of Fiction Content." },
      { n: "04", discipline: "Immersive tech", years: "2020", place: "Immersio Labs",
        quote: "The frame opened up. An idea could become a space someone walked into.",
        caption: "Built AR and VR experiences for Samsung and Indian Oil as Experiential Marketing Lead." },
      { n: "05", discipline: "Global tech", years: "2021-22", place: "Metabloqs, Zurich (remote)",
        quote: "I learned to make unfamiliar technology feel understandable.",
        caption: "Led brand and product storytelling for a 3D virtual world, supporting CHF 1.25M in fundraising." },
      { n: "06", discipline: "Entrepreneurship", years: "2022-25", place: "Creatiwe Global",
        quote: "Building a company meant building the conditions for good work.",
        caption: "Co-founded a creative business that reached ₹2 Cr in annual revenue, with a core team of 25." },
      { n: "07", discipline: "Management", years: "2026", place: "IIM Ahmedabad",
        quote: "I began to see creative organisations as systems I could question and redesign.",
        caption: "Studied Management in Creative Businesses and developed the CreativeOS concept." },
      { n: "08", discipline: "Convergence", years: "2026-now", place: "ShopOS",
        quote: "Art, engineering and enterprise now meet in the same day.",
        caption: "Senior Creative Lead since July 2026, working with a 29-member team on AI films." }
    ]
  },

  showreel: {
    caption: "A few minutes of the work. Sound on, if you can.",
    linkLabel: "Watch the full reel →"
  },

  explore: {
    kicker: "Explore",
    title: "Go a little deeper.",
    sub: "Four rooms. Pick one.",
    cards: [
      { id: "work", title: "Work", meta: "Cases · 10 projects",
        blurb: "The problem, the decisions I owned and what came of it.",
        chips: ["Storytelling", "Personalisation", "Strategy"], cta: "Work →" },
      { id: "films", title: "Films", meta: "ShopOS studio · 4 formats",
        blurb: "Hybrid, VFX, fully generated and vertical dramas.",
        chips: ["Hybrid", "Generated", "AI dramas"], cta: "Films →" },
      { id: "lab", title: "Lab", meta: "Systems · experiments",
        blurb: "Workflows, Python, ComfyUI and the CreativeOS concept.",
        chips: ["ComfyUI", "Python", "CreativeOS"], cta: "Lab →" },
      { id: "about", title: "About", meta: "Music · engineering · management",
        blurb: "Three disciplines, eight chapters and the person in between.",
        chips: ["IIM Ahmedabad", "Thapar", "Prayag Sangeet Samiti"], cta: "About →" }
    ]
  },

  closing: {
    title: "Still curious. Still learning. Still building.",
    sub: "If you work where story, craft and new technology meet, I'd like to hear about it.",
    cta: "Contact"
  },

  footer: {
    line: "Imagined by Akshaan, in Bengaluru. Cue says hi."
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

  about: {
    title: "The person in between.",
    paragraphs: [
      "I trained in Hindustani classical music, then studied mechanical engineering. For a while they felt like two different people. They weren't. Music taught me to listen. Engineering taught me to ask how things work.",
      "Since 2018 I've worked where stories meet technology: fiction at Fork Media, AR and VR at Immersio Labs, a 3D virtual world at Metabloqs from Zurich, remotely, and then Creatiwe Global, the company I co-founded. Today I'm Senior Creative Lead at ShopOS in Bengaluru, where we make AI films and personalised creative at scale.",
      "I studied Management in Creative Businesses at IIM Ahmedabad because I wanted to understand creative organisations as systems. I still believe the best work lives in the overlap. A story gives an idea meaning. A system makes it repeatable. Craft makes it worth paying attention to."
    ],
    foundations: [
      { area: "Management", place: "IIM Ahmedabad", detail: "Management in Creative Businesses, 2026" },
      { area: "Engineering", place: "Thapar Institute of Engineering & Technology", detail: "B.E., Mechanical Engineering, 2014-18" },
      { area: "Music", place: "Prayag Sangeet Samiti", detail: "B.A., Hindustani classical music, first division with distinction, 2012" }
    ]
  },

  notes: [
    "1. Film titles match the ShopOS showcase labels (Fashion party film, Earbuds launch film, etc.). Swap in client-approved names if they exist.",
    "2. Films page credits the ShopOS team generally. Confirm Akshaan's exact role on each film, and whether named team credits should be added.",
    "3. Do not name the Fizzy Goblet celebrity (Kareena Kapoor Khan per blueprint) until likeness and client clearance are confirmed. Footwear campaign celebrity also left unnamed.",
    "4. Carousel ties Van Heusen to personalisation and SHEIN to catalogue/lifestyle production per the developer blueprint. Confirm scope before publishing. The 15k figure in the hero is ads only; AI voice-call count is not confirmed.",
    "5. 2,000 assets/day is labelled 'at peak' everywhere. Keep it that way.",
    "6. Pill and CreativeOS meta use 'IIM-A Ventures / OpenAI Summer Residency' as on the CV. The developer blueprint asks to hold this combined wording until the programme and permission are documented.",
    "7. CRED, LEGO and L'Oréal dial lines say 'Selected engagement' because the sources give no specific project. Fill in the real context or drop them.",
    "8. CV spells 'Van Huesen' and 'StoryTv'. Site uses 'Van Heusen' and 'StoryTV'. CV should be corrected.",
    "9. Saudi entry uses 'Saudi Ministry of Investment' (MISA, per blueprint); CV says 'Saudi Ministry'. Confirm the name. Swiss banking clients stay unnamed.",
    "10. Brands are labelled 'Brands along the way', not 'clients', since some came via employers. Logos need permission.",
    "11. Dates use plain hyphens (2014-18). Chapter 08 years read '2026-now'.",
    "12. 'Senior Creative Lead' is the ShopOS title per the latest CV (older blueprint copy says Creative Head). 29-member team is described as 'working with', not direct reports.",
    "13. AI Dramas marked Shipped; ShopOS Films marked Ongoing. Confirm both statuses.",
    "14. CHF 1.25M is always 'supporting' fundraising. Creatiwe ₹2 Cr is annual revenue; confirm the fiscal year.",
    "15. Hero 'strong' names Prime Video, SHEIN, BMW and LEGO as brand exposure, not direct-client claims. Keep the wording 'with brands like'.",
    "16. Buddy lines are jokes, not facts. The ragas line assumes Akshaan trained in vocals (developer blueprint says 'Hindustani Classical Music, Vocals'); confirm."
  ].join("\n")
};
