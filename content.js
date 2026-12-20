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
    cv: "Download CV ↓",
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
    backing: "Backed by Binny Bansal, Flipkart co-founder · $20 million raised",      // one line, one style
    // "What I do today": a lead in bold, then two paragraphs, each with its own space (handoff, 19 December 2026)
    // the copy brief (20 December 2026): a heading, three paragraphs and the four workstreams
    title: "Building a creative business inside an AI company.",
    focus: "At ShopOS, I help build the creative practice inside an AI-native commerce platform. I work with enterprise clients from discovery and commercial conversations through creative strategy, solution design, production and delivery.",
    focus2: "The work brings filmmakers, designers and engineers into the same room. We turn brand requirements into repeatable workflows, using model APIs, Python scripts, ComfyUI and generative media alongside human creative judgement.",
    focus3: "The challenge is not simply to make more things. It's to make the right things, consistently.",
    work: [
      { t: "Discover", line: "Understand the enterprise problem, commercial objective, brand context and constraints." },
      { t: "Design", line: "Shape the narrative, solution architecture and workflow with the people who will use it." },
      { t: "Build", line: "Work with AI models, scripts, APIs, agentic workflows and production teams to make the idea repeatable." },
      { t: "Deliver", line: "Coordinate stakeholders, production approvals, quality assurance and rollout. Learn from real-world feedback." }
    ],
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

  // 02b The machinery behind the magic (website copywriting brief, 20 December 2026). One loom: six stages are the
  // warp threads, each project is a thread woven through them, and what it makes is woven underneath. Turn the loom
  // over (the back of a tapestry) to see the machinery: the same stages as a node graph with the tools and the credits.
  // Every line here is from the project's own case study page. Nothing is made up and nothing is a new figure: the
  // tools named are the ones the case study names, team work is credited to the team, and a stage with no visual of
  // its own shows words, not an invented screen.
  machinery: {
    kicker: "The technology beneath the work",
    title: "The machinery behind the magic.",
    sub: "I build stories. I also enjoy figuring out what happens after the story has been approved: the scripts, the models, the data, the decisions and the systems that make creative work scale.",
    front: "The story", back: "The machinery",
    // the warp: the same six stages for every project. `human` is the gold thread: people decide here.
    stages: [
      { name: "Brief" }, { name: "Brand context" }, { name: "Human decisions", human: true },
      { name: "AI & production" }, { name: "Quality checks" }, { name: "Delivery" }
    ],
    projects: [
      { id: "van-heusen", brand: "Van Heusen", thread: "#b4472c", link: "case-studies/van-heusen.html",
        idea: "A festive film for every shop.",
        made: "A Diwali film that ends with each retailer's own shop name, on screen and in the voiceover.",
        loop: { from: 4, to: 3, label: "Retry failed rows" },
        steps: [
          { say: "A retailer list, three festivals and one idea from Van Heusen's team.", how: ["Retailer spreadsheet", "Onam · Durga Puja · Diwali"], note: "The Van Heusen team originated the idea." },
          { say: "One festive film carries the brand. Only its ending changes.", how: ["Shared opening, encoded once", "Local-language voiceover"] },
          { say: "People chose the story, the languages and the end card every shop would get.", how: ["Creative approval", "End-card layout"] },
          { say: "Each shop's name is cleaned, set on screen and spoken in the film's voice.", how: ["Python", "OpenCV", "FFmpeg", "ElevenLabs"], note: "Mask the old lettering, rebuild the background, set the new name. Long names shrink before they wrap." },
          { say: "Loudness is matched, file sizes stay small and failed rows are retried.", how: ["Loudness match", "VMAF at the size budget", "Pause, resume, retry"] },
          { say: "Films went out on WhatsApp, and an AI voice agent called retailers afterwards.", how: ["Cloudinary", "CSV map per retailer", "AI voice agent"] }
        ],
        credit: "Built with the ShopOS team. Akshaan's role: creative technologist and account manager." },
      { id: "peter-england", brand: "Peter England", thread: "#2f5bd3", link: "case-studies/peter-england.html",
        idea: "A launch that leaves a system behind.",
        made: "Explainer and lifestyle videos for a brand launch, from one coordinated creative process.",
        loop: { from: 3, to: 2, label: "Revise and return" },
        steps: [
          { say: "A launch brief and the films it needed.", how: ["Launch brief", "Deliverable requirements"] },
          { say: "A shared brand memory: what stays true about the brand, written down once.", how: ["Brand memory", "Reusable creative context"] },
          { say: "Brand and production teams approved the direction, or sent it back.", how: ["Creative approval", "Revise or approve"] },
          { say: "Claude drafted concepts, then launch-specific scripts. Generation started after approval.", how: ["Claude", "Concepts → scripts", "Automated generation"] },
          { say: "Two editors assembled and finished every film.", how: ["Editors", "Final review"] },
          { say: "Explainer and lifestyle videos, ready for the launch.", how: ["Explainer videos", "Lifestyle videos"] }
        ],
        credit: "A ShopOS team build. The back of the loom is a logical reconstruction of the described process, not the deployed software." },
      { id: "amazon-basics", brand: "Amazon Basics", thread: "#e8930c", link: "case-studies/amazon-basics.html",
        idea: "One product brief, fifteen marketplace assets.",
        made: "A full product set: eight square listing images and seven A+ banners.",
        loop: { from: 4, to: 3, label: "Repair the specific failure" },
        modules: true,
        steps: [
          { say: "A product brief and reference images become a profile of verified facts.", how: ["Product brief", "Reference images", "Verified counts and claims"] },
          { say: "Copy starts from the live listing. Unsupported claims are rewritten before they reach the artwork.", how: ["Live listing copy", "Module rules"] },
          { say: "A person confirms part counts, and the team picks how closely to follow the live listing.", how: ["Creative", "Mirror", "Copy Lock"] },
          { say: "Each module gets its own plan and render, so no headline repeats.", how: ["TypeScript", "Trigger.dev", "GPT Image", "Sloosh canvas export"] },
          { say: "Every image is checked for text, specifications, brand and quality. Failures are repaired, the rest flagged.", how: ["Copy and number checks", "Gemini review", "Targeted repair"] },
          { say: "Listing images and A+ banners for the marketplace.", how: ["8 listing images · 1:1", "7 A+ banners · 21:9"] }
        ],
        credit: "In progress at ShopOS. Workflow details from engineering notes prepared by Madhur." },
      { id: "shein", brand: "SHEIN", thread: "#161615", link: "case-studies/shein.html",
        idea: "Five editorial looks per product. The garment stays exact.",
        made: "One studio original becomes five editorial images, each with a new setting, pose and styling.",
        loop: { from: 4, to: 3, label: "Back to generation" },
        steps: [
          { say: "Fast fashion needs new visuals faster than a shoot calendar allows.", how: ["SKU-level requirements"] },
          { say: "SHEIN's own studio photography is the starting point, checked before anything is made.", how: ["Input validation", "Reference imagery"] },
          { say: "Each product gets five distinct scenes, poses and styling choices.", how: ["Scene direction", "Styling"] },
          { say: "Five editorial images are generated from the one studio photograph.", how: ["Image generation"] },
          { say: "Model identity, garment and pattern are checked before anything is approved.", how: ["Fidelity checks", "Quality gates"] },
          { say: "Approved catalogue images, ready to go live.", how: ["Catalogue delivery"] }
        ],
        credit: "Akshaan: Senior Creative Lead and workflow contributor. Process and images from ShopOS's published case study; exact tools are not named there." }
    ],
    // the four spools that feed the loom; `stages` lights the warp threads each one runs through
    keySolid: "the order things happen",
    keyDash: "where work goes back a step",
    keyGold: "where people decide",
    capsTitle: "Four threads, one cloth.",
    caps: [
      { n: "01", title: "Creative AI & orchestration", tags: "Python scripts · AI APIs · ComfyUI · Agentic workflows · LLM-powered creative development · Multimodal AI",
        line: "Turn a creative brief into a connected production workflow, with reusable context, generation and human review.", stages: [1, 3, 4] },
      { n: "02", title: "Enterprise solutions & deployment", tags: "Customer discovery · Solution design · Technical scoping · API integration · Stakeholder alignment · Workflow rollout",
        line: "Start with the business problem. Shape a solution that fits the customer's actual process, then work with the team to get it delivered.", stages: [0, 1, 5] },
      { n: "03", title: "Film, design & immersive technology", tags: "Filmmaking · Scriptwriting · Creative direction · CGI · VFX · Blender · Unreal Engine · AR/VR · Interactive prototypes",
        line: "Translate complex ideas into things people can see, feel, understand or experience.", stages: [2, 5] },
      { n: "04", title: "Creative operations & business building", tags: "Creative automation · Brand consistency · Quality gates · Human-in-the-loop production · Commercial ownership · Account management · Team leadership",
        line: "Build the team, the process and the commercial logic behind the work, not just the next deliverable.", stages: [2, 4, 5] }
    ],
    open: "Read the case study"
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
