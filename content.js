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
    title: "Akshaan Kumar, creative scientist | Imagined by Akshaan",
    description: "Akshaan Kumar is a creative scientist working where storytelling, technology, business and human creativity meet. 8+ years across films, creative businesses and AI. Senior Creative Lead at ShopOS, Bengaluru."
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
    // shown in every footer (the narrator brief: keep the fictional tribute label)
    tribute: "The narrator is a fictional tribute character. His lines are original, not quotations or an endorsement.",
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
        intro: ["I'm Steve Jobs. But enough about me. This is about Akshaan. He's a creative scientist."],
        // The owner's narrator brief (20 December 2026): he is Akshaan's unofficial biographer, so each line tells
        // you something about how Akshaan thinks, builds, leads or makes. Original fictional lines, not quotations.
        // A seat's line of "" says nothing there. <seat>More is said once, a few seconds later, to whoever stays.
        lines: {
          hero: "Meet Akshaan. An engineer who became a filmmaker without ever giving up engineering.",
          heroMore: "Six job titles. One recurring habit: turning a good idea into something real.",
          shopos: "He joined an AI company to help build the creative practice. The job was never just to generate a better picture.",
          machinery: "Behind the filmmaker: Python scripts, model APIs and ComfyUI workflows. Behind the technology: someone who still cares how the film feels.",
          machineryMore: "The most difficult API is still between marketing and engineering. He's spent a fair amount of his career working on that integration.",
          brands: "An automated workflow can pass its checks and still produce a film he doesn't like. That's where taste enters the architecture.",
          films: "This site contains a lot of films. The director in him has a rather different idea of restraint.",
          filmsMore: "",
          cases: "His favourite deliverable isn't necessarily the last video. Sometimes it's the process that makes the next video easier.",
          career: "As a founder, he pitched the ideas, built the team and got the work delivered. There was nobody else to blame for the very optimistic timeline.",
          education: "A degree in music. An engineering degree from Thapar. Management at IIM Ahmedabad. Apparently curiosity is an interdisciplinary programme.",
          educationMore: "To him, a creative brief is an engineering problem with feelings.",
          about: "He thinks art, commerce and engineering have more in common than their respective departments would admit.",
          contact: "If you're building something that needs both imagination and a good understanding of how things work, I think the two of you should talk.",
          outro: "He has spent years making complicated things understandable and imagined things real. Curious to see what he builds next.",
          reel: "He can change his mind about the format without changing his mind about the story. A very useful skill."      // on the films page
        },
        // A click turns him into the next of these versions (see uVar in js/cue.js: 5 mortarboard, 3 dark lenses and
        // earphones, 1 cap, 4 an apple on his head, 2 dark lenses, 0 as he comes) and he says that version's line.
        cycle: [5, 3, 1, 4, 2, 0],
        clicks: {
          // a version with several lines says the next one each time the clicks come round to it; none repeats until all are said
          5: ["My job is to explain why his résumé looks like six people with remarkably similar names.", "He trained in classical music. Which explains his obsession with timing, rhythm and knowing when not to add another thing.", "Ask him a question. He'll probably come back with a prototype instead of an answer."],
          3: ["He built this with Claude and Codex. I asked him to remove a button. He built an entire character.", "His three favourite words? Possibly 'what if we…' Unfortunately, the sentence rarely stops there.", "He wants the machine to do the repetition and the artist to keep the judgement. Not the other way around."],
          1: ["He makes films, builds workflows and talks to clients. Usually about the same problem.", "There's a mechanical engineer hiding in most of his film treatments. You can tell by the number of moving parts.", "His favourite kind of problem is one that belongs to three departments and nobody quite owns."],
          4: ["He has an inconvenient tendency to ask how something could work better just as everyone is about to go home.", "A pitch deck, a film, a prototype. To Akshaan they're different ways of making an idea understandable.", "He called this a portfolio. I suspect it's a small creative technology project that happens to have a CV attached."],
          2: ["He likes technology when it gives people more room to be human. Less so when it gives them another form to fill.", "He believes a good business should solve a meaningful problem. The money is the reason it gets to keep solving it.", "A creatively ambitious person with an interest in operations. It makes for slightly unusual conversations about spreadsheets."],
          0: ["Pay attention to the pattern, not the job titles. Every chapter is about making complicated things work.", "Building a studio taught him there was a business behind every beautiful frame. Building inside an AI company taught him there was a system behind the business.", "You've read the work. Now ask him about the decisions behind it. That's where he becomes particularly animated."]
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
    role: "AI Deployment Strategist",            // on its own line, above the facts (handoff, 19 December 2026)
    facts: ["8+ years telling stories", "100+ films", "Senior Creative Lead at ShopOS"]
  },

  heroHead: {
    title: "Weaving humanity into technology.",
    roles: "I tell stories, build creative systems and turn emerging technology into solutions people can actually use.",      // the supporting line (copy brief)
    years: [["8+ years", " of professional experience."], ["30 years", " of creative living."]],
    now: "Senior Creative Lead at ShopOS · Bengaluru, India",
    work: "Selected work",                       // to the case studies
    films: "Watch the films",                     // to the film library
    mac: "AKSHAAN"                                   // pressed into the front of the small computer
  },

  hero: {
    hello: "Hello, I'm Akshaan.",
    rolePrefix: "I'm",
    // the roles roll through one after another (vedant, 19 December 2026: bring the changing word back, with the deployment strategist in it);
    // a single entry would stay put, in bold
    roles: ["a storyteller.", "a filmmaker.", "a creative technologist.", "an AI deployment strategist.", "a systems thinker.", "an entrepreneur."],      // the copy brief (20 December 2026)
    // The introduction, read a paragraph at a time as the page scrolls.
    //   text    *stars* mark a phrase for a hand-drawn loop (or an underline if it is long); ~tildes~ always underline;
    //           a blank line (\n\n) starts a new line of its own within the same paragraph
    //           ^carets^ give a phrase a little tint and weight; {photo-name} sets one of his photographs on its own line
    //   pen     "yellow" or "violet": the pen for this paragraph's marks (left out, the two take turns)
    //   record  rows that join the list on the right while this paragraph is read
    //   wear    what Cue puts on for it: phones, beret, headset, hardhat, goggles, gradcap or none
    //   look    Cue's face while it is read: neutral, welcome, amused, skeptical, contemplative, delighted, deadpan,
    //           surprised, proud, affectionate, confused or playful
    // The four paragraphs of the website copy brief (20 December 2026), in its order; the figures are the ones already approved
    story: [
      { text: "I’ve spent the past ^eight years^ moving between film sets, enterprise meetings and emerging technology.\n\nI’ve directed *films*, built *immersive experiences*, founded a creative business and helped build a creative practice inside an AI company.",
        look: "welcome", wear: "none", record: [{ label: "Years telling stories", value: "8+" }, { label: "Fiction and branded films", value: "100+" }] },
      { text: "Today, I work where ~storytelling meets system design~: customer discovery, creative strategy, AI workflows and the journey from an idea to a deliverable that actually works.",
        pen: "yellow", look: "proud", wear: "hardhat", record: [{ label: "Views on Creatiwe campaigns", value: "150M+" }, { label: "Programmes delivered at Creatiwe", value: "120+" }, { label: "Creative assets a day, at peak", value: "2,000" }, { label: "Individualised ads at ShopOS", value: "15k" }, { label: "People on the ShopOS creative team", value: "29" }] },
      { text: "{iima-arrival} My education spans ^Hindustani classical music^, ^mechanical engineering^ at Thapar and ^management in creative businesses^ at *IIM Ahmedabad*.\n\nThree disciplines, one instinct: *connect the dots.*",
        look: "contemplative", wear: "gradcap", record: [{ label: "Disciplines studied", value: "3" }] },
      { text: "I’m happiest when an idea becomes something you can *watch, try or hold.*",
        pen: "yellow", look: "affectionate", wear: "none" }
    ]
  },

  // 02 ShopOS: the ring holds the ShopOS work; the words below it are the wireframe's
  carousel: {
    name: "ShopOS",
    // three slides, one line each: the company, Sloosh, the team (the studios slide was taken out: no roll-up framing)
    items: [
      // the first slide is the Life at ShopOS film (final round, 17 December 2026); its line is the caption under it
      { id: "shopos", name: "A look inside ShopOS, from the first pitch to the final frame.", href: "" },
      { id: "sloosh", name: "Sloosh, the AI studio where the work gets made.", href: "" },
      { id: "team", name: "The team that makes it work.", href: "" }
    ],
    // what ShopOS is, under its name; then who backs it (no fund name, no revenue figures)
    tagline: "An AI-native operating system for e-commerce brands.",
    backing: "Raised $20 million, backed by Binny Bansal",      // one line, one style
    // "What I do today": a lead in bold, then two paragraphs, each with its own space (handoff, 19 December 2026)
    // the copy brief (20 December 2026): a heading and two paragraphs (the closing line and the four workstreams were cut, 21 December 2026)
    title: "Building a creative business inside an AI company.",
    focus: "At ShopOS, I help build the creative practice inside an AI-native commerce platform. I work with enterprise clients from discovery and commercial conversations through creative strategy, solution design, production and delivery.",
    focus2: "The work brings filmmakers, designers and engineers into the same room. We turn brand requirements into repeatable workflows, using model APIs, Python scripts, ComfyUI and generative media alongside human creative judgement.",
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

  // AI solutions and R&D (21 December 2026). Three tabs, one per kind of work, with that work's brands named small at the
  // top right. The output is one endless arc of stills, the tab's brands mixed, one from each in turn (media.js,
  // machinery). The machinery is how the brand in front was made: its workflow as a node graph (Discover, Design, Build,
  // Deliver). Every step is from that brand's own case study page, and nothing is a new figure. The machinery side carries no
  // credit or case study line (vedant, 21 December 2026): it is only the run, printed like a terminal.
  // Each brand's `notes` sit at the foot of the stage they belong to. Every note is a sentence from that brand's own case
  // study page, shortened at most; none adds a fact or a figure (22 December 2026).
  machinery: {
    kicker: "The technology beneath the work",
    title: "AI solutions and R&D.",
    sub: "AI solutions and experiments across three kinds of work: what came out, and the machinery behind it.",
    kinds: [
      { title: "Enterprise solutions", brands: ["van-heusen", "gail-fire-simulation", "metabloqs"] },
      { title: "Creative AI", brands: ["peter-england", "shein", "amazon-basics", "fizzy-goblet"] },
      { title: "Creative operations", brands: ["bmw-official-renders", "diljit-dosanjh", "glucon-d", "kookaburra", "teachmint"] }
    ],
    stages: ["Discover", "Design", "Build", "Deliver"],
    views: { output: "The output", machinery: "The machinery" },
    // the line under the command counts what the run holds: each is [one, many]
    count: { steps: ["step", "steps"], wires: ["connection", "connections"], tools: ["tool", "tools"], people: ["decided by people", "decided by people"], loops: ["goes back a step", "go back a step"] },
    note: "Note",
    run: "run workflow",
    swipe: "Swipe to follow the workflow",
    open: "Read the case study",
    brands: {
      "van-heusen": {
        label: "Van Heusen", logo: "assets/brands/van-heusen.png", link: "case-studies/van-heusen.html",
        nodes: [
          { id: "vh-idea", stage: "discover", type: "human", title: "Van Heusen idea", detail: "The Van Heusen team originated the idea of a film for every shop." },
          { id: "retailer-sheet", stage: "discover", type: "input", title: "Retailer spreadsheet", detail: "Each store name is read from the retailer spreadsheet." },
          { id: "festival-films", stage: "design", type: "step", title: "Three festival films", detail: "Onam in Malayalam, Durga Puja in Bengali, Diwali in Hindi." },
          { id: "clean-names", stage: "design", type: "step", title: "Clean store names", detail: "City tags and legal suffixes removed; 1,253 entries changed in the Diwali run." },
          { id: "onscreen-name", stage: "build", type: "step", title: "Replace on-screen name", detail: "Old lettering masked, background rebuilt, new name laid out; long names shrink." },
          { id: "elevenlabs", stage: "build", type: "tool", title: "ElevenLabs voice line", detail: "Last line spoken with the store name, loudness matched to the original." },
          { id: "render-ending", stage: "build", type: "tool", title: "Python, OpenCV, FFmpeg", detail: "Only the 151-frame ending is rendered per store; the opening is encoded once." },
          { id: "cloudinary", stage: "build", type: "tool", title: "Cloudinary upload", detail: "Cloudinary hosts the films; a CSV maps each retailer to its film." },
          { id: "whatsapp", stage: "deliver", type: "step", title: "WhatsApp delivery", detail: "Films delivered to retailers over WhatsApp." },
          { id: "films", stage: "deliver", type: "output", title: "12,476 films", detail: "836 Onam, 344 Durga Puja and 11,296 Diwali films." },
          { id: "voice-agent", stage: "deliver", type: "tool", title: "AI voice agent", detail: "Followed up with retailers: 17,241 calls including retries." },
          { id: "feedback", stage: "deliver", type: "output", title: "Retailer feedback", detail: "41.3 hours of conversations; 96 to 99% positive or neutral tone." }
        ],
        edges: [["vh-idea", "festival-films"], ["retailer-sheet", "clean-names"], ["festival-films", "onscreen-name"], ["clean-names", "onscreen-name"], ["clean-names", "elevenlabs"], ["onscreen-name", "render-ending"], ["elevenlabs", "render-ending"], ["render-ending", "cloudinary"], ["cloudinary", "render-ending", "loop"], ["cloudinary", "whatsapp"], ["whatsapp", "films"], ["films", "voice-agent"], ["voice-agent", "feedback"]],
        notes: [{ stage: "discover", text: "Every retailer got the same opening film and a custom ending with their shop name." }, { stage: "design", text: "The job can pause, resume and retry failed rows. In the Diwali run, no film failed after retry." }]
      },
      "gail-fire-simulation": {
        label: "GAIL / ONGC", logo: null, link: "case-studies/gail-fire-simulation.html",
        nodes: [
          { id: "sops", stage: "discover", type: "input", title: "Safety SOPs", detail: "Engineering context, safety hazards and approved SOPs." },
          { id: "lms", stage: "discover", type: "input", title: "Learner profiles", detail: "An LMS provided company-specific learner profiles." },
          { id: "domain-model", stage: "design", type: "step", title: "Domain modelling", detail: "Safety SOPs and hazard context translated into a learning experience." },
          { id: "gaming-ux", stage: "design", type: "step", title: "Gaming UX", detail: "Immersive scenarios and interaction designed with gaming UX." },
          { id: "vr-runtime", stage: "build", type: "step", title: "VR fire scenario", detail: "Virtual fire scenario with headset-based interaction." },
          { id: "llm-ux", stage: "build", type: "tool", title: "Early LLM experiments", detail: "Language-model use to improve UX, reported in 2022." },
          { id: "practice", stage: "deliver", type: "step", title: "Hazard and SOP practice", detail: "Learners practise hazard recognition and approved procedures in VR." },
          { id: "reflect", stage: "deliver", type: "step", title: "Review and repeat", detail: "Review learning and repeat practice (a proposed UX view)." },
          { id: "coe", stage: "deliver", type: "output", title: "Centre of Excellence", detail: "Installed at a Centre of Excellence." }
        ],
        edges: [["sops", "domain-model"], ["domain-model", "vr-runtime"], ["gaming-ux", "vr-runtime"], ["lms", "vr-runtime"], ["vr-runtime", "practice"], ["llm-ux", "practice"], ["practice", "reflect"], ["reflect", "practice", "loop"], ["practice", "coe"]],
        notes: [{ stage: "discover", text: "Physical fire scenarios are difficult to reproduce safely and consistently." }, { stage: "design", text: "Procedures are learnt through experience, not passive instruction alone." }, { stage: "build", text: "Industry 4.0, the human layer: industrial domain knowledge connected to immersive training." }]
      },
      "metabloqs": {
        label: "Metabloqs", logo: "assets/brands/metabloqs.png", link: "case-studies/metabloqs.html",
        nodes: [
          { id: "enterprise-needs", stage: "discover", type: "input", title: "Enterprise use cases", detail: "Discover enterprise needs and use cases for going virtual." },
          { id: "creative-direction", stage: "design", type: "human", title: "Brand and creative lead", detail: "Branding, marketing and creative direction, led by Akshaan as Creative Head." },
          { id: "spatial-ux", stage: "design", type: "step", title: "Spatial UX journeys", detail: "Experience journeys and product management for virtual interactions." },
          { id: "llm-ux", stage: "design", type: "tool", title: "Early LLM experiments", detail: "Early language-model experiments explored ways to improve Web3 UX." },
          { id: "unreal", stage: "build", type: "tool", title: "Unreal Engine", detail: "3D environments and prototypes for use cases in Unreal Engine." },
          { id: "unity", stage: "build", type: "tool", title: "Unity", detail: "3D use-case development in Unity." },
          { id: "xinfin", stage: "build", type: "tool", title: "XinFin blockchain", detail: "Web3 layer: XinFin blockchain, digital assets and NFTs." },
          { id: "immersive", stage: "build", type: "step", title: "Virtual cities and events", detail: "Virtual cities, enterprise experiences and virtual events." },
          { id: "films", stage: "deliver", type: "output", title: "Use-case films", detail: "Use-case films, 3D visualisations and demonstrations." },
          { id: "investor", stage: "deliver", type: "output", title: "Investor narratives", detail: "Investor narratives and enterprise presentations that supported fundraising." },
          { id: "community", stage: "deliver", type: "step", title: "Discord and NFT drops", detail: "Discord community management and NFT drops." }
        ],
        edges: [["enterprise-needs", "spatial-ux"], ["creative-direction", "spatial-ux"], ["llm-ux", "spatial-ux"], ["spatial-ux", "unreal"], ["spatial-ux", "unity"], ["unreal", "immersive"], ["unity", "immersive"], ["xinfin", "immersive"], ["immersive", "films"], ["creative-direction", "films"], ["films", "investor"], ["immersive", "community"]],
        notes: [{ stage: "discover", text: "Began during COVID, when organisations needed new ways to meet, learn and engage customers." }, { stage: "discover", text: "Real-world-inspired virtual cities, with a virtual Paris for brands." }, { stage: "deliver", text: "The goal: virtual spaces that are useful for events, brand experiences and social interaction." }]
      },
      "peter-england": {
        label: "Peter England", logo: null, link: "case-studies/peter-england.html",
        nodes: [
          { id: "launch-brief", stage: "discover", type: "input", title: "Launch brief", detail: "Deliverable requirements for the launch." },
          { id: "brand-memory", stage: "discover", type: "input", title: "Brand memory", detail: "Persistent brand knowledge: what stays true about the brand." },
          { id: "claude", stage: "design", type: "tool", title: "Claude concepts", detail: "A Claude-powered workflow generates concept options from context and brief." },
          { id: "scripts", stage: "design", type: "step", title: "Launch scripts", detail: "Each concept adapted into a launch-specific script." },
          { id: "approval", stage: "design", type: "human", title: "Human creative approval", detail: "Peter England and ShopOS production teams review: revise or approve." },
          { id: "generation", stage: "build", type: "step", title: "Automated generation", detail: "The automated workflow starts only after approval." },
          { id: "assets", stage: "build", type: "step", title: "Generated assets", detail: "Generated production material." },
          { id: "editors", stage: "build", type: "human", title: "Two editors", detail: "Two editors assemble and finish the videos." },
          { id: "final-review", stage: "deliver", type: "human", title: "Final review", detail: "Final review before delivery." },
          { id: "videos", stage: "deliver", type: "output", title: "10 videos in 24h", detail: "Ten explainer and lifestyle videos within a reported 24 hours." }
        ],
        edges: [["launch-brief", "claude"], ["brand-memory", "claude"], ["claude", "scripts"], ["scripts", "approval"], ["approval", "claude", "loop"], ["approval", "generation"], ["generation", "assets"], ["assets", "editors"], ["editors", "final-review"], ["final-review", "videos"]],
        notes: [{ stage: "discover", text: "The brand is context, not a prompt written from scratch." }, { stage: "build", text: "The editors were not replaced by the engine. They were part of the delivery system." }, { stage: "deliver", text: "Automation between decisions. Human judgement at the decisions." }]
      },
      "shein": {
        label: "SHEIN", logo: "assets/brands/shein.svg", link: "case-studies/shein.html",
        nodes: [
          { id: "studio-originals", stage: "discover", type: "input", title: "Studio originals", detail: "SHEIN's existing studio photography for each SKU." },
          { id: "sku-reqs", stage: "discover", type: "input", title: "SKU requirements", detail: "Reference imagery and SKU-level requirements." },
          { id: "validate", stage: "design", type: "step", title: "Validate inputs", detail: "Check SKU reference inputs." },
          { id: "optimise", stage: "design", type: "step", title: "Workflow optimisation", detail: "Reduce attempts per approved image: 17 generations down to 2." },
          { id: "generate", stage: "build", type: "step", title: "Generate five visuals", detail: "Distinct scenes, poses and styling per SKU." },
          { id: "fidelity", stage: "build", type: "step", title: "Fidelity checks", detail: "Model identity, facial consistency, garment and pattern accuracy." },
          { id: "qc", stage: "deliver", type: "human", title: "QC review", detail: "Review and approval before delivery; one partial-bandwidth reviewer." },
          { id: "catalogue", stage: "deliver", type: "output", title: "Catalogue assets", detail: "Five distinct images per product; about 50% shorter time to go live." }
        ],
        edges: [["studio-originals", "validate"], ["sku-reqs", "validate"], ["validate", "generate"], ["optimise", "generate"], ["generate", "fidelity"], ["fidelity", "generate", "loop"], ["fidelity", "qc"], ["qc", "catalogue"]],
        notes: [{ stage: "discover", text: "Fashion moves faster than a shoot calendar." }, { stage: "build", text: "A new setting, pose and styling each time, with the garment and the model kept exact." }, { stage: "deliver", text: "Results as reported by ShopOS in its published SHEIN case study." }]
      },
      "amazon-basics": {
        label: "Amazon Basics", logo: "assets/brands/amazon-basics.png", link: "case-studies/amazon-basics.html",
        nodes: [
          { id: "brief", stage: "discover", type: "input", title: "Brief and references", detail: "The job supplies a product brief and reference images." },
          { id: "extract", stage: "discover", type: "step", title: "Extract product facts", detail: "Brief and images read into a verified product profile." },
          { id: "confirm-parts", stage: "discover", type: "human", title: "Confirm part counts", detail: "A person confirms part counts when photos do not show the whole product." },
          { id: "mode", stage: "design", type: "step", title: "Choose a mode", detail: "Creative, Mirror, Copy Lock or Eval Only." },
          { id: "plan-copy", stage: "design", type: "step", title: "Plan and verify copy", detail: "Concept and layout per module; unsupported claims rewritten." },
          { id: "sloosh", stage: "design", type: "tool", title: "Sloosh canvas", detail: "The workflow is designed as a Sloosh canvas and exported." },
          { id: "trigger", stage: "build", type: "tool", title: "Trigger.dev runner", detail: "The exported canvas runs as a TypeScript workflow on Trigger.dev." },
          { id: "gpt-image", stage: "build", type: "tool", title: "GPT Image render", detail: "Each module rendered from art brief, copy, specs and references." },
          { id: "checks", stage: "build", type: "step", title: "Text, spec, brand checks", detail: "Copy, numbers and brand colours are checked first." },
          { id: "gemini", stage: "build", type: "tool", title: "Gemini review", detail: "Gemini reviews each image against that module's requirements." },
          { id: "repair", stage: "build", type: "step", title: "Targeted repair", detail: "Image edit, corrected prompt or new render; strongest attempt kept." },
          { id: "product-set", stage: "deliver", type: "output", title: "15-image product set", detail: "8 square listing images and 7 widescreen A+ banners; issues flagged." }
        ],
        edges: [["brief", "extract"], ["confirm-parts", "extract"], ["extract", "plan-copy"], ["mode", "plan-copy"], ["sloosh", "trigger"], ["plan-copy", "gpt-image"], ["trigger", "gpt-image"], ["gpt-image", "checks"], ["checks", "gemini"], ["gemini", "repair"], ["repair", "checks", "loop"], ["gemini", "product-set"]],
        notes: [{ stage: "design", text: "A per-module plan stops the same headline or icon row from repeating." }, { stage: "deliver", text: "A design change ships as a new export, so the team keeps using the same runner." }, { stage: "deliver", text: "First validation run, 13 images: 7 passed first time, 4 were repaired, 2 stayed flagged." }]
      },
      "fizzy-goblet": {
        label: "Fizzy Goblet", logo: null, link: "case-studies/fizzy-goblet.html",
        nodes: [
          { id: "script", stage: "discover", type: "input", title: "Castle-scale script", detail: "A Cinderella-inspired jutti story needing a castle-scale world." },
          { id: "refs", stage: "discover", type: "input", title: "Authorised references", detail: "Talent references and live-action assets, subject to rights." },
          { id: "breakdown", stage: "design", type: "step", title: "Physical vs digital split", detail: "Shot breakdown deciding what is shot live and what is built digitally." },
          { id: "shoot", stage: "build", type: "step", title: "Green-screen shoot", detail: "4 hours with Kareena; 150+ people on set at Mehboob Studios, Mumbai." },
          { id: "palace", stage: "build", type: "step", title: "AI palace build", detail: "3 to 4 weeks of AI palace development and lighting alignment." },
          { id: "seedance", stage: "build", type: "tool", title: "Seedance", detail: "Likeness generation was flagged by the platform, per the project account." },
          { id: "assembly", stage: "build", type: "step", title: "Hybrid assembly", detail: "Live performance integrated with generated environments." },
          { id: "continuity", stage: "deliver", type: "step", title: "Continuity review", detail: "Facial geometry, expression, motion, lighting and edit continuity." },
          { id: "approval", stage: "deliver", type: "human", title: "Talent and brand sign-off", detail: "Platform compliance and talent and brand approval before release." },
          { id: "deliverables", stage: "deliver", type: "output", title: "Hero film + suite", detail: "Hero film, six performance videos and 25 edited images; 3.8M main film views." }
        ],
        edges: [["script", "breakdown"], ["breakdown", "shoot"], ["breakdown", "palace"], ["refs", "seedance"], ["seedance", "palace"], ["shoot", "assembly"], ["palace", "assembly"], ["assembly", "continuity"], ["continuity", "approval"], ["approval", "deliverables"]],
        notes: [{ stage: "discover", text: "The rule: authorised material, official permission and platform-compliant workflows." }, { stage: "design", text: "Build the world digitally. Keep the human performance central." }, { stage: "design", text: "Kareena appears in three scenes." }]
      },
      "bmw-official-renders": {
        label: "BMW India", logo: "assets/brands/bmw.svg", mark: true, link: "case-studies/bmw-official-renders.html",
        nodes: [
          { id: "models", stage: "discover", type: "input", title: "Supplied 3D models", detail: "Supplied vehicle models, used where available." },
          { id: "photos", stage: "discover", type: "input", title: "Real photographs", detail: "Photographic environments the cars are placed into." },
          { id: "modelling", stage: "design", type: "step", title: "Bespoke modelling", detail: "Models built from scratch where required." },
          { id: "blender", stage: "design", type: "tool", title: "Blender scene", detail: "Blender materials, lighting and camera alignment." },
          { id: "render", stage: "build", type: "step", title: "Vehicle render", detail: "Vehicle render matched to the photographic context." },
          { id: "composite", stage: "build", type: "step", title: "Compositing", detail: "Rendered vehicle integrated into the real photograph." },
          { id: "art-direction", stage: "deliver", type: "human", title: "Art direction", detail: "Poster layouts and marketing collateral." },
          { id: "collateral", stage: "deliver", type: "output", title: "Campaign visuals", detail: "Official BMW India marketing collateral." }
        ],
        edges: [["models", "blender"], ["models", "modelling"], ["modelling", "blender"], ["photos", "blender"], ["blender", "render"], ["render", "composite"], ["photos", "composite"], ["composite", "art-direction"], ["art-direction", "collateral"]],
        notes: [{ stage: "discover", text: "No generative AI. Traditional 3D modelling, rendering and photographic compositing." }, { stage: "design", text: "The objective: preserve vehicle geometry and brand fidelity." }, { stage: "build", text: "Make the virtual vehicle belong in the real world." }]
      },
      "diljit-dosanjh": {
        label: "Diljit Dosanjh", logo: null, link: "case-studies/diljit-dosanjh.html",
        nodes: [
          { id: "event", stage: "discover", type: "input", title: "BMW JOYTOWN", detail: "A two-day event with a short window of relevance." },
          { id: "two-views", stage: "design", type: "human", title: "Two perspectives", detail: "Beyond the stage (documentary) and inside the experience (live reels)." },
          { id: "artist-bts", stage: "build", type: "step", title: "Artist BTS", detail: "Documentary-style capture of Diljit behind the performance." },
          { id: "live-perf", stage: "build", type: "step", title: "Live performance", detail: "Event footage of the performances." },
          { id: "social-capture", stage: "build", type: "step", title: "Social capture", detail: "Reel-ready moments for social." },
          { id: "handoff", stage: "build", type: "step", title: "Handoff and selection", detail: "Footage handoff and editorial selection." },
          { id: "onsite-edit", stage: "deliver", type: "step", title: "On-site editing", detail: "Shot and edited on location while the event continued." },
          { id: "outputs", stage: "deliver", type: "output", title: "Artist stories + reels", detail: "Live edits for Diljit, BMW social content, a Chainsmokers video, an aftermovie." }
        ],
        edges: [["event", "two-views"], ["two-views", "artist-bts"], ["two-views", "live-perf"], ["two-views", "social-capture"], ["artist-bts", "handoff"], ["live-perf", "handoff"], ["social-capture", "handoff"], ["handoff", "onsite-edit"], ["onsite-edit", "outputs"]],
        notes: [{ stage: "discover", text: "The focus: Diljit Dosanjh, and the human moments behind the spectacle." }, { stage: "design", text: "Production and post-production ran in parallel." }, { stage: "deliver", text: "As artists finished performing, footage moved straight into rapid-turnaround edits." }]
      },
      "glucon-d": {
        label: "Glucon-D", logo: null, link: "case-studies/glucon-d.html",
        nodes: [
          { id: "scenarios", stage: "discover", type: "input", title: "Four scenarios", detail: "Dance, cycling, the daily commute and a family outing." },
          { id: "storyboards", stage: "design", type: "step", title: "Storyboards", detail: "A pre-production storyboard for each of the four TVCs." },
          { id: "lighting", stage: "design", type: "step", title: "Lighting study", detail: "Sunny, soft lighting study for The Park." },
          { id: "scout", stage: "design", type: "step", title: "Location scout", detail: "Amphitheatre scout for The Dancers." },
          { id: "filming", stage: "build", type: "step", title: "Filming", detail: "The four scenarios were filmed." },
          { id: "tvcs", stage: "deliver", type: "output", title: "Four 15s TVCs", detail: "The Dancers, Cyclists, Office Commute and The Park, in eight languages." }
        ],
        edges: [["scenarios", "storyboards"], ["storyboards", "lighting"], ["storyboards", "scout"], ["lighting", "filming"], ["scout", "filming"], ["filming", "tvcs"]],
        notes: [{ stage: "discover", text: "Four everyday ways to feel the summer heat." }, { stage: "build", text: "Each 15-second TVC began with its own storyboard." }]
      },
      "kookaburra": {
        label: "Kookaburra", logo: "assets/brands/kookaburra.png", mark: true, link: "case-studies/kookaburra.html",
        nodes: [
          { id: "leadership", stage: "discover", type: "human", title: "Leadership discussions", detail: "Talks with Kookaburra's global and India leadership shape the mandate." },
          { id: "taxonomy", stage: "discover", type: "step", title: "Product taxonomy", detail: "Product taxonomy and navigation." },
          { id: "brand-arch", stage: "design", type: "step", title: "Product personalities", detail: "Distinct product characters within one coherent master brand." },
          { id: "product-ui", stage: "design", type: "step", title: "Product UI", detail: "Product differentiation and the UI and UX journeys." },
          { id: "folklore", stage: "design", type: "step", title: "Folklore pitch", detail: "Exploratory pitch on the spring-in-the-bat legend, as fictional humour." },
          { id: "shopify", stage: "build", type: "tool", title: "Shopify storefront", detail: "Designed and developed the Shopify storefront." },
          { id: "auth", stage: "build", type: "step", title: "Authentication programme", detail: "Product authentication and an inventory-linked programme." },
          { id: "athlete-films", stage: "build", type: "step", title: "Athlete films", detail: "Films with Jos Buttler and Jake Fraser-McGurk at cricket academies." },
          { id: "cro", stage: "deliver", type: "step", title: "Conversion and CRO", detail: "E-commerce development and conversion-oriented design." },
          { id: "store", stage: "deliver", type: "output", title: "Live store", detail: "Kookaburra India store, from browsing equipment to the product page." },
          { id: "films", stage: "deliver", type: "output", title: "Brand and athlete films", detail: "The Sound of Cricket brand film and three athlete reels." }
        ],
        edges: [["leadership", "brand-arch"], ["leadership", "taxonomy"], ["leadership", "folklore"], ["taxonomy", "product-ui"], ["brand-arch", "product-ui"], ["product-ui", "shopify"], ["shopify", "auth"], ["auth", "cro"], ["cro", "store"], ["brand-arch", "athlete-films"], ["athlete-films", "films"]],
        notes: [{ stage: "discover", text: "The brief: translate global heritage into Indian relevance." }, { stage: "build", text: "Filmed at cricket academies in Delhi and Ahmedabad." }, { stage: "deliver", text: "An ongoing engagement in 2026." }]
      },
      "teachmint": {
        label: "Teachmint", logo: "assets/brands/teachmint.png", link: "case-studies/teachmint.html",
        nodes: [
          { id: "founders", stage: "discover", type: "input", title: "Founder discovery", detail: "Founders' insights on product philosophy and priorities." },
          { id: "feature-map", stage: "discover", type: "step", title: "Feature mapping", detail: "Key capabilities translated into benefits." },
          { id: "script", stage: "design", type: "step", title: "Script architecture", detail: "A shared narrative built around priority feature modules." },
          { id: "plan", stage: "design", type: "step", title: "Modular production plan", detail: "Shared scenes and reusable footage planned before the shoot." },
          { id: "shoot", stage: "build", type: "step", title: "Two-day shoot", detail: "Shared scenes and product demonstrations captured in two days." },
          { id: "vfx", stage: "build", type: "step", title: "VFX", detail: "Rotoscoping, chroma keying and screen compositing to show the panel." },
          { id: "edit", stage: "build", type: "step", title: "Modular edits", detail: "Distinct narratives assembled from shared footage." },
          { id: "brand-film", stage: "deliver", type: "output", title: "Brand film", detail: "Product philosophy and the overall proposition." },
          { id: "feature-films", stage: "deliver", type: "output", title: "Feature films", detail: "Focused product demonstrations." },
          { id: "perf-ads", stage: "deliver", type: "output", title: "Performance ads", detail: "Benefit-led edits for marketing; content reused for two years." }
        ],
        edges: [["founders", "feature-map"], ["feature-map", "script"], ["script", "plan"], ["plan", "shoot"], ["shoot", "vfx"], ["vfx", "edit"], ["edit", "brand-film"], ["edit", "feature-films"], ["edit", "perf-ads"]],
        notes: [{ stage: "discover", text: "Approached as a content strategy challenge, not a single-film brief." }, { stage: "design", text: "Won against established agencies with an efficiency-led production approach." }, { stage: "build", text: "Rotoscoping isolated foreground elements. Green screen supported screen replacement." }]
      }
    }
  },

  // 03 Brands: the dial, then the train of names
  dial: {
    all: "View all films",
    items: [
      // the owner's order (15 December 2026). `vid` is a film in media/; `pics` stills that take turns; neither, an empty
      // screen until the film arrives. `badge` is a small label on the screen.
      // `heading` is the approved headline, `line` one sentence on what was made (17 December 2026).
      // `figure` is the campaign's proof point, on its own line under the caption (19 December 2026); a list keeps results apart.
      { brand: "Fizzy Goblet", vid: "ai-jutti", hold: 1400, heading: "Bebo × AI", line: "We shot Kareena Kapoor Khan on green screen and built the world around her in post.", figure: "3.8M main film views" },
      // a short silent loop cut from the JOYTOWN aftermovie, Diljit first; the backstage opening shot is still to come
      { brand: "Diljit × BMW", loop: "joytown-dial", heading: "Diljit live. The edit was live, too.", line: "From backstage to the stage, we made social cuts as BMW JOYTOWN unfolded.", link: "case-studies/diljit-dosanjh.html", linkText: "See the JOYTOWN case study ↗", figure: "2 days of live coverage" },
      { brand: "Van Heusen", vid: "ai-rhea", loop: "onam-dial", badge: true, heading: "12,476 AI films for Aditya Birla Group.", line: "A nationwide Van Heusen Innerwear campaign across Onam, Durga Puja and Diwali.", figure: "12,476 films delivered" },
      { brand: "Glucon-D", vid: "glucon-dance", loop: "glucon-summer-dial", loopAudio: true, heading: "Four TVCs. Eight languages. One Glucon-D summer.", line: "Four films for four everyday ways to feel the summer heat.", figure: "150M reported views across channels" },
      { brand: "Teachmint", vid: "teachmint-x", loop: "teachmint-dial", heading: "A smartboard. Eight films. A sales toolkit.", line: "Two days on set yielded feature-led films that sales partners could show schools.", figure: "2 days on set", link: "case-studies/teachmint.html", linkText: "See the Teachmint case study ↗" },
      { brand: "GAIL", vid: "gail-fire", loop: "gail-dial", cue: "Akshaan built a fire drill in Unreal before generative AI. The fire was virtual. The UX research and the team meetings were very real.", heading: "Rehearsing a plant fire before it happens.", line: "A VR drill lets teams practise the decisions they’d make in a real emergency." },
      { brand: "Coke Zero Zero", vid: "sp-coke-zero-zero", heading: "We launched Coke Zero Zero drinking a Diet Coke.", line: "A launch package of 3D product films, AI video and stills built for social.", figure: ["7.2M+ views", "4.7M+ views"], figureNote: "across two campaign videos" },
      { brand: "BMW", loop: "bmw-render-dial", cue: "Before Astra or Fable, Akshaan lit these BMWs in Blender. Back then, a prompt was a Teams message asking, ‘Can we move the light?’", heading: "From Blender viewport to BMW campaign.", line: "See how Blender renders were composited into finished BMW campaign imagery.", link: "case-studies/bmw-official-renders.html#visual", linkText: "See the render breakdown ↗" }
    ]
  },

  clients: {
    kicker: "Brands",
    label: "Brands, agencies & collaborators",
    caption: "Selected engagements and collaborations across my career.",
    // the grid shows twelve at a time and the rest come round; the owner's first seven lead (14 December 2026)
    rows: [
      ["Indian Oil", "BMW", "WLDD", "CRED", "Van Heusen", "Aditya Birla Group", "Porsche", "Mothercare", "Dabur", "Samsung", "PwC", "Kookaburra", "SHEIN"],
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
      { id: "glucon-d", brand: "Glucon-D", title: "Four TVCs. Eight languages. One Glucon-D summer.", line: "Four films for four everyday ways to feel the summer heat." },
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
    // The six cards as approved in the handoff of 18 December 2026: where, two short paragraphs (caption, about) and the
    // skill labels; mark is the phrase the pen underlines in the quote, fig the figure it loops in the caption.
    // logo: a small mark beside the company name (ink: true draws a white mark in ink). The picture or film for each job
    // is in media.js → chapters, in the same order.
    items: [
      { n: "01", poster: "The Second Renaissance", place: "ShopOS", role: "Senior Creative Lead", years: "Jul 2026–Present", where: "Bangalore",
        logo: "assets/shopos-mark.svg", ink: true,
        quote: "A creative practice became a systems problem.", mark: "systems problem",
        caption: "Build Python scripts, ComfyUI pipelines and model API integrations for banner versioning, video localisation and catalogue imagery.",
        about: "Lead creative teams from pitch to delivery, with review steps for brand consistency and product fidelity.",
        skills: ["Deployment strategy", "Strategic storytelling", "Production automation", "Workflow design", "Creative quality control"] },
      { n: "02", poster: "The Founder", place: "Creatiwe Global", role: "Founder & Creative Director", years: "Jul 2022–Oct 2025", where: "Delhi",
        logo: "assets/brands/creatiwe-mark.webp",
        quote: "Ideas needed a studio. The studio needed an operating model.", mark: "operating model",
        caption: "Founded a creative technology studio and built an in-house team backed by a network of 250+ specialists across India.",
        about: "Led client engagements from discovery and pitch through creative strategy and delivery, translating complex briefs into brand films, CGI and immersive AR and VR experiences.",
        skills: ["Agency building", "Brand strategy", "Client advisory", "Film production", "Immersive technology"] },
      { n: "03", poster: "World 2.0", place: "Metabloqs", role: "Creative Head", years: "Jan 2021–Jun 2022", where: "Switzerland",
        logo: "assets/brands/swiss-flag.svg",
        quote: "Making emerging technology understandable, immersive and commercially relevant.", mark: "commercially relevant",
        caption: "Led product design for virtual Paris, the flagship city of Switzerland’s first metaverse. We planned and built the 3D city for real-time exploration in Unreal Engine.", fig: "3D",
        about: "Created investor films and pitch decks during a CHF 1.25M raise, and translated partner briefs into immersive prototypes.",
        skills: ["Product storytelling", "Investor communications", "Immersive design", "3D prototyping"] },
      { n: "04", poster: "Reality, Extended", place: "Immersio Labs", role: "Experiential Marketing Lead", years: "Mar 2020–Nov 2020", where: "Delhi",
        logo: "assets/brands/immersio-labs.webp",
        quote: "Turning technical knowledge into experience.", mark: "into experience",
        caption: "Designed a VR safety simulation for an oil and gas client and developed immersive films for a consumer electronics brand.",
        about: "Prototyped interactions in Figma and led design and production sprints across AR and VR projects.",
        skills: ["VR simulation", "Interactive UX", "Technical storytelling", "Agile production"] },
      { n: "05", place: "Fork Media Group", role: "Head of Fiction Content", years: "Oct 2018–Jan 2020", where: "Mumbai",
        quote: "A writers' room taught me how narratives become production systems.", mark: "production systems",
        caption: "Built the scripted video pipeline from writers’ room to post, leading teams that delivered 100+ fiction and branded films.",
        about: "Developed original formats and turned sponsor briefs into stories that fit each publication’s audience.",
        skills: ["Scripted storytelling", "Original IP", "Branded content", "Production leadership"] },
      { n: "06", poster: "On Air", place: "Radio Mirchi", role: "Content Creator / Digital Intern", years: "Jul 2018–Sep 2018", where: "Chandigarh",
        logo: "assets/brands/radio-mirchi.png",
        quote: "Before I made images, I learned to write for the ear.", mark: "for the ear",
        caption: "I started in digital content at Radio Mirchi. It taught me to find the hook early and write for the ear.",
        skills: ["Digital content", "Audience-first writing", "Audio storytelling"] }
    ]
  },

  education: {
    title: "How I learned to make things.",
    closing: "Music taught me to listen. Engineering taught me to think in systems. Entrepreneurship taught me that solving the right problem matters as much as making the right thing.",
    // the latest first (owner, 15 December 2026); the pen lines run back from the earliest
    items: [
      // place: the short name on the book; full / credential / notes: the full wording under it (designer brief v2.6;
      // Akshaan to confirm against the certificates, and Prof. Karna's permission, before launch)
      { place: "IIM Ahmedabad", detail: "Management in Creative Businesses · Strategy & scale", years: "2026", logo: "assets/edu/iima-logo.svg",
        full: "Indian Institute of Management Ahmedabad", credential: "Management in Creative Businesses, Creative & Cultural Business Programme (CCBP)",
        notes: ["Mentored by Prof. Amit Karna", "CreativeOS concept selected by IIMA Ventures"],
        book: { pages: [
          [["assets/edu/iima/campus.webp", "The brick courtyard at IIM Ahmedabad"], ["media/photos/iima-classmates-sm.webp", "Akshaan with classmates in an IIM Ahmedabad classroom"]],
          [["assets/edu/iima/workshop.webp", "An IIM Ahmedabad workshop"], ["assets/edu/iima/cohort.webp", "The cohort with its Draw Yourself project"]],
          [["assets/edu/iima/classroom.webp", "A classroom discussion"], ["media/photos/p-iap8674-sm.webp", "Speakers at the IIM Ahmedabad lectern"]],
          [["assets/edu/iima/after-class.webp", "Akshaan with Prof. Amit Karna and classmates"], ["media/photos/iima-stage-sm.webp", "Akshaan receiving his programme certificate"]],
          [["media/photos/iima-certificate-sm.webp", "Akshaan with his certificate on campus"]]
        ] } },
      { place: "Thapar Institute", detail: "Mechanical Engineering · Logic & systems", years: "Apr 2014–Jun 2018", logo: "assets/edu/thapar-logo.png",
        full: "Thapar Institute of Engineering & Technology", credential: "Bachelor of Technology (B.Tech.), Mechanical Engineering",
        notes: ["Engineering taught me to think in systems: how design decisions, constraints and components shape the whole."],
        // the scrapbook handoff of 19 December 2026: two photos a page; the two stage photos that are in the music book are left out here
        book: { pages: [
          [["media/photos/thapar/thaparian-food-festival.webp", "Group portrait in front of the 2016 Thapar food festival backdrop"], ["media/photos/thapar/campus-festival-group.webp", "Friends wearing festival passes at Thapar University"]],
          [["media/photos/thapar/IMG_7407.webp", "Classmates gathered for a candid indoor group photo"], ["media/photos/thapar/IMG_7409.webp", "Cast group on the Ek Deewana Tha campus theatre poster"]],
          [["media/photos/thapar-7406.webp", "Friends in kurtas at a college festival night"], ["media/photos/music/stage-group.webp", "Group posing beside colourful stage lettering"]],
          [["media/photos/music/outdoor-acoustic.webp", "Akshaan performing on acoustic guitar for an outdoor audience"], ["media/photos/thapar/outdoor-theatre.webp", "Outdoor theatre performance at Thapar University"]],
          [["media/photos/thapar/IMG_7408.webp", "Six classmates in formal dress at Thapar"], ["media/photos/thapar/IMG_7410.webp", "Black-and-white photo of three friends on a hillside"]]
        ] } },
      { place: "Prayag Sangeet Samiti", detail: "B.A. Hindustani Classical Music · Emotion & expression", years: "2012",
        full: "Prayag Sangeet Samiti", credential: "Bachelor of Arts, Hindustani Classical Music",
        notes: ["Five-year programme", "First Division with Distinction"],
        book: { pages: [
          [["media/photos/music/performer-and-crowd.webp", "Akshaan facing the crowd during a live performance"], ["media/photos/music/live-band-vocal.webp", "Akshaan singing with a live band in front of an audience"]],
          [["media/photos/music/izhaar-vocal.webp", "Akshaan singing on the Izhaar stage"], ["media/photos/music/vocal-close-up.webp", "Close-up of Akshaan singing into a microphone"]],
          [["media/photos/thapar/concert-from-stage.webp", "A Thapar University performance viewed from the stage"], ["media/photos/music/electric-guitar.webp", "Akshaan playing electric guitar under green stage lighting"]]
        ] } }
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
    mentorsTitle: "Some lovely people he’s met along the way",
    // handwritten round the photographs, in the same pen as the notes elsewhere
    ink: { name: "Akshaan, off the clock", placeLabel: "Location:", placeStruck: "somewhere cold", place: "Bengaluru, India" },
    mentorsIntro: "What mentors, collaborators and clients said about working with Akshaan. Written comments are first-person paraphrases.",
    // The row runs from the page's left edge to the edge of the screen. Order from the handoff of 19 December 2026:
    // Amit, Chitra, Marc, Nawazuddin, Anchal, Megha, Nitin. Then the designer handoff "latest changes" of the same day: Amit, Nawazuddin, Marc, Ranbir, with Chitra after them.
    // Ranbir and Nawazuddin must both show on arrival (vedant): keep them in the first four.
    // topic: the small label over the words. Every picture has the same frame. A person with no portrait shows their logo.
    mentors: [
      { name: "Prof. Amit Karna", role: "Professor of Strategy and Dean of Alumni & External Relations, IIM Ahmedabad",
        topic: "Strategy & leadership", photoAlt: "Prof. Amit Karna and Akshaan together at IIM Ahmedabad",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "I’ve seen Akshaan spot opportunities, connect the dots and bring structure to creative work. He leads with empathy.",
        note: "Prof. Karna mentored me at IIM Ahmedabad while I was working through the business behind CreativeOS. I took the questions from those conversations back into the way I build." },
      { name: "Nawazuddin Siddiqui", role: "Hindi cinema actor · National Film Award winner · Two Filmfare OTT wins · International Emmy nominee", topic: "Filmmaking", video: true, quote: "बहुत बढ़िया है यार", lang: "hi" },
      { name: "Marc-André Schauwecker", role: "President, Swiss Association of MBAs",
        topic: "Storytelling & client relationships",
        logo: "assets/brands/swissmbas.png", logoAlt: "Swiss Association of MBAs",
        testimonial: "I liked how Akshaan made complex ideas easy for clients to picture. The way he told the story in a pitch helped us build those relationships." },
      { name: "Ranbir Kapoor", role: "Hindi cinema actor known for Rockstar, Barfi! and Sanju", topic: "On set", photoAlt: "Akshaan with Ranbir Kapoor",
        quote: "Akshaan’s energy on a film set is unmatched. He’s the real rockstar!" },
      { name: "Chitra Malik", role: "Assistant Vice President | Head Marketing and Ecommerce, Van Heusen", photoAlt: "Chitra Malik in a garden",
        topic: "Client delivery & teamwork", logo: "assets/brands/van-heusen.png", logoAlt: "Van Heusen Innerwear",
        testimonial: "I loved the AI film. I still can’t believe Akshaan and the team pulled it off in three days." },
      { name: "Anchal Jain", role: "Co-chair, IIM Ahmedabad CCBP · Founding partner, Val-More Action Advisory",
        topic: "Creative judgment with AI",
        logo: "assets/edu/iima-logo.svg", logoAlt: "IIM Ahmedabad",
        testimonial: "I’m sceptical of AI, but I loved Akshaan’s films. He knows where the technology helps the story, and he carries that judgment from the first idea to the final cut." },
      { name: "Megha Schauwecker", role: "Co-founder, Metabloqs",
        topic: "Commitment",
        logo: "assets/brands/metabloqs.png", logoAlt: "Metabloqs",
        testimonial: "When Akshaan commits to something, I know he’ll see it through." },
      { name: "Nitin Saluja", role: "Government & Public Affairs, LEGO APAC", role2: "London School of Economics",
        topic: "Originality",
        logo: "assets/brands/lego.svg", logoAlt: "LEGO",
        testimonial: "I loved Akshaan’s ideas, especially the unexpected directions he took them in." }
    ]
  },

  // 09 Contact
  closing: {
    title: "Curious about what comes next.",
    sub: "I'm curious about places where creative ambition, difficult business problems and emerging technology are taken equally seriously. If you're building something interesting, let's talk.",
    line: "Let's make something interesting.",
    cta: "Connect the dots",      // opens his email (designer brief v2.6)
    cv: "Download CV ↓",
    outro: "The next chapter might be with you. Shall we talk?"
  },

  footer: {
    line: "Imagined by Akshaan, in Bengaluru."
  },

  films: {
    title: "All films.",
    // the film the page opens on, large
    featured: { vid: "ai-jutti", title: "Fizzy Goblet", tag: "With Kareena Kapoor", link: "case-studies/fizzy-goblet.html" },
    sub: "Films, CGI, generative media and immersive experiences. I shape stories and creative direction, and work with talented artists, editors and technologists to bring the ideas to life.",
    sections: [
      { id: "ai", n: "01", label: "AI Studio", own: true,
        title: "More from the AI studio.",
        body: "Brand films, launch promos, fashion films and music made with generative tools.",
        items: [
          { vid: "ai-vh", title: "Van Heusen", link: "case-studies/van-heusen.html" },
          { vid: "ai-jutti", title: "Fizzy Goblet", tag: "Festive jutti film", link: "case-studies/fizzy-goblet.html" },
          { vid: "ai-rhea", title: "Van Heusen Onam Banger", tag: "AI film" },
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
