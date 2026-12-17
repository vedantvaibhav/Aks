/* Media map. Every film is one of Akshaan's own, from the Drive folders (media/, listed in LIB); some photos come from the current imaginedbyakshaan.com.
   Swap any entry here without touching layout code. */
(function () {
  var W = 'https://cdn.prod.website-files.com/693c474fd12dfd536c91222f/';


  var photos = {
    team: W + '694d4842b7e0df143d89dd53_IMG_2957.avif',
    stage: W + '694d442a934bb3527efa1dd0_WhatsApp%20Image%202025-11-10%20at%2015.16.40.avif',
    mountains: W + '694d409febc6d94b41996de2_Screenshot%202025-12-25%20at%207.12.08%20PM.avif',
    techsparks: W + '694d41b2046f51c6917ccfb8_Screenshot%202025-12-25%20at%207.16.54%20PM.avif',
    aurora: W + '694d40fc698cc16da7fe93a4_Screenshot%202025-12-25%20at%207.12.40%20PM.avif',
    summit: W + '694d4805b85d6f3179698447_Screenshot%202025-12-25%20at%207.13.38%20PM.avif',
    museum: W + '694d41320e1fdaf600109bf0_Screenshot%202025-12-25%20at%207.10.27%20PM.avif',
    vr: W + '694bd45fa1a84fe6a25ab3af_6299cc904677c3258f2eff152e206f41.avif',
    monitor: W + '694bd4afb46a964320bb92e1_afc617ffa835ea4f16e7fff6e30ef2e5.avif',
    camera: W + '694d49f81113b98977bafab8_Gemini_Generated_Image_wlclmgwlclmgwlcl.avif',
    chrome: W + '694bd5e995754d4c135fe25c_36446cc0e2a3544f090369642a2188f8.avif'
  };

  /* Our own films, in this repo under media/ (from the Showreel, Peter England and ShopOS portfolio folders on Drive;
     the private register of which Drive file is which lives in a Google Doc, not here). Each key has three files:
     posters/<key>.webp (loads with the page), films/<key>.mp4 (720p: plays in place, silently, and in the player) and previews/<key>.mp4 (6 s, silent: the reel's viewer).
     To move them to a CDN later, change V and nothing else. LIB is written by the encode script: [seconds, width, height]. */
  var R = (document.body && document.body.getAttribute('data-root')) || '';
  var V = R + 'media/';
  var LIB = {
    'acadally-fiber': [306.4, 1280, 720], 'acadally-food': [286.0, 1280, 720], 'ai-cee': [17.1, 1702, 720],
    'ai-fashion-01': [40.7, 1700, 720], 'ai-fodl-01': [45.3, 1700, 720], 'ai-fodl-abluka': [38.3, 720, 1280], 'ai-jutti': [91.6, 1448, 720],
    'ai-prime-day': [35.2, 1280, 720], 'ai-promo-02': [50.6, 720, 1280], 'ai-rhea': [62.7, 1280, 720], 'ai-vh': [56.3, 1280, 720],
    'best-abyss-tote': [8.2, 720, 926], 'best-ajmal': [15.1, 720, 1280], 'best-brandfilm-02': [27.5, 720, 1288],
    'best-esdee': [22.2, 1700, 720], 'best-fibo': [33.3, 1280, 720], 'best-fizzix': [36.6, 720, 1288],
    'best-lighter-holder': [10.0, 720, 926], 'best-maison-1': [10.0, 720, 964], 'best-maison-2': [6.6, 720, 964],
    'best-pandoras-box': [10.0, 720, 926], 'best-psyfyi': [32.4, 720, 1080], 'best-touch-of-death': [9.6, 720, 1078],
    'cgi-dabur-gulabari': [20.0, 720, 1280], 'cgi-dabur-marching': [13.3, 720, 1280], 'cgi-dabur-ram-mandir': [19.9, 720, 1280],
    'cgi-dhara-oil': [14.1, 720, 1280], 'cgi-export-connect': [25.0, 720, 1280], 'cgi-fair-handsome': [25.4, 720, 1280],
    'cgi-gulp': [17.6, 720, 1280], 'cgi-jiomart-1': [11.5, 720, 1280], 'cgi-jiomart-2': [23.1, 720, 1280], 'cgi-laneige': [22.6, 720, 1280],
    'cgi-lf-bakery': [20.0, 720, 1280], 'cgi-metabloqs-paris': [57.1, 1434, 720], 'cgi-metabloqs-retail': [68.0, 1280, 720],
    'cgi-mobile-case': [31.5, 960, 544], 'cgi-suroskie-2': [51.3, 720, 1280], 'cgi-suroskie-oil': [4.0, 960, 544],
    'gail-cinematics': [237.3, 1622, 720], 'gail-fire': [43.7, 1330, 720], 'gail-walkthrough': [102.1, 1330, 720],
    'glucon-commute': [15.1, 1280, 720], 'glucon-cycling': [15.1, 1280, 720], 'glucon-dance': [15.1, 1280, 720],
    'glucon-parents': [15.1, 1280, 720], 'meta-ecloset': [264.6, 1280, 720], 'meta-kempinski': [58.7, 1280, 720],
    'meta-metabloqs-2': [56.7, 1434, 720], 'meta-retail': [63.0, 1280, 720], 'meta-videowall': [71.1, 1356, 720],
    'pe-five-favourites': [40.0, 1280, 720], 'pe-lifestyle': [18.6, 1280, 720], 'pe-logo-reveal': [24.1, 1280, 720],
    'pe-pant-1': [27.0, 1280, 720], 'pe-pant-2': [25.5, 1280, 720], 'pe-stool-reel': [17.8, 720, 1280], 'pe-vapour-tee': [22.7, 1280, 720],
    'pe-wa-video-1209': [24.7, 1024, 576], 'pe-wa-video-1210': [23.1, 1024, 576], 'sp-agilitas-25hrs': [37.3, 1280, 720],
    'sp-agilitas-4k': [27.0, 1280, 720], 'sp-anniversary': [17.8, 720, 1280], 'sp-aristocrat-femme': [18.8, 720, 1280],
    'sp-aurum-summer': [12.4, 720, 1280], 'sp-bon-credit-1': [24.3, 1698, 720], 'sp-bon-credit-2': [54.9, 1698, 720],
    'sp-cerise': [17.6, 720, 1280], 'sp-coke-zero-zero': [25.1, 720, 1280], 'sp-jock-jones': [22.5, 720, 1280],
    'sp-jockey': [22.2, 1698, 720], 'sp-levis-editorial': [20.2, 720, 1280], 'sp-levis-lifestyle': [27.0, 720, 1280],
    'sp-nothing-teaser': [10.0, 1280, 720], 'sp-rani-jeans': [14.0, 720, 1280], 'sp-shasta-jeans': [14.4, 720, 1280],
    'shopos-life': [22.0, 1280, 720], 'sp-shein-1': [20.0, 720, 1280], 'sp-sloosh-micro-drama': [136.9, 1280, 720], 'sp-stacie-jeans': [12.4, 720, 1280],
    'sp-thanksgiving': [23.9, 720, 1280], 'sp-van-heusen-diwali': [100.9, 720, 1280], 'sp-video-1': [21.9, 720, 1280],
    'sp-video-1b': [17.2, 720, 1280], 'teachmint-x': [96.8, 1280, 720], 'teachmint-x2': [41.2, 1280, 720]
  };
  var PICS = {
    'bmw-bts': [1800, 980], 'bmw-i3': [1200, 1500], 'bmw-white-blue': [1800, 1012], 'bmw-x3x5x7': [1800, 1350], 'bmw-x5x7-zoe': [1800, 1012],
    'bmw-x5x7': [1800, 1350], 'bmw-x7': [1800, 1012], 'pe-wa-img-1': [712, 590], 'pe-wa-img-2': [712, 1315], 'pe-wa-img-3': [1600, 900],
    'pe-wa-img-4': [1188, 1325], 'kookaburra-activation': [1600, 898], 'glucon-campaign': [1120, 640], 'amazon-brandos-workflow': [1200, 680]
  };
  function mmss(t) { t = Math.round(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  var posterTimes = { 'shopos-life': 0, 'ai-jutti': 42.28, 'ai-rhea': 14.47, 'glucon-dance': 4.65, 'teachmint-x': 22.34, 'gail-fire': 16.81 };
  function own(k) {
    var e = LIB[k];
    if (!e) return null;
    // Start in-place playback at the poster frame. Most posters use the 30% mark.
    return { video: V + 'films/' + k + '.mp4', preview: V + 'previews/' + k + '.mp4', poster: V + 'posters/' + k + '.webp', dur: mmss(e[0]), at: posterTimes[k] ?? Math.round(e[0] * 3) / 10, w: e[1], h: e[2], v: e[2] > e[1] };
  }
  function me(k) { return V + 'photos/' + k + '-sm.webp'; }   // his own photographs (the PERSONAL PHOTOS folder), 720 px
  function pic(k) { return { src: V + 'photos/' + k + '.webp', sm: V + 'photos/' + k + '-sm.webp', w: (PICS[k] || [])[0], h: (PICS[k] || [])[1] }; }

  window.MEDIA = {
    films: {},                      // the old ShopOS-website clips are gone; every film is in LIB (own)
    own: own,
    dialLoop: function (key, film, hasAudio) {
      return Object.assign({}, film, {
        video: V + 'previews/' + key + '.mp4',
        poster: V + 'posters/' + key + '.webp',
        at: 0, dur: '', silent: !hasAudio
      });
    },
    pic: pic,
    lib: LIB,
    photos: photos,
    portrait: 'assets/akshaan.webp',                     // the colour crop from the museum original
    // A photo drops in beside each paragraph of the hero's story, and clears away when
    // the reading moves on. Keyed by paragraph (0 is the first). Each: [photo, shape (tall, wide or square), which part to keep,
    // how much lower to sit, in percent].
    // Each photo appears once on the page: the journey, the career years and About each have their own.
    shots: {
      0: [[me('p-3054'), 'tall', '50% 40%']],          // a theatre: stories
      1: [[me('iima-arrival'), 'tall', '61% 64%']],       // IIM Ahmedabad
      2: [[me('techsparks-conversation'), 'tall', '50% 43%']],          // a summit stage: entrepreneurship
      3: [[me('p-5187'), 'tall', '50% 45%']],          // the team he built
      4: [[me('p-2011'), 'square', '50% 55%']],        // Florence: a renaissance
      5: [[me('p-2148'), 'tall', '50% 40%']]           // a room where people do their best work
    },
    // The small computer on the first screen: his own photographs (720 x 476), shown on its screen as they are
    mac: ['iima-arrival-sm', 'mc-7009', 'mc-2543', 'mc-0903', 'mc-3054', 'mc-2011', 'mc-1651', 'mc-6690', 'mc-3066'].map(function (k) { return V + 'photos/' + k + '.webp'; }),
    showreelVimeo: '1149425273',
    // the marks under "The internet was my other university" (content.js → education.internet.marks)
    learning: {
      'YouTube': R + 'assets/learning/youtube.svg', 'Discord': R + 'assets/learning/discord.svg', 'Wikipedia': R + 'assets/learning/wikipedia.svg',
      'Substack': R + 'assets/learning/substack.svg', 'Blender': R + 'assets/learning/blender.svg', 'Unreal Engine': R + 'assets/learning/unreal-engine.svg'
    },
    showreel: own('ai-prime-day'),
    // Ring icon art: a poster, or a glyph class (see .g-* in site.css)
    // Brand logos (official marks, from Wikimedia Commons and the Katalog site). A brand with no entry shows its name in type.
    logos: {
      'Saudi Ministry of Investment': 'assets/brands/saudi-ministry-of-investment.webp',
      'Prime Video': 'assets/brands/prime-video.svg', 'SHEIN': 'assets/brands/shein.svg', 'Van Heusen': 'assets/brands/van-heusen.png',
      'BMW': 'assets/brands/bmw.svg', 'LEGO': 'assets/brands/lego.svg', "L'Oréal": 'assets/brands/loreal.svg', 'Samsung': 'assets/brands/samsung-blue.png',
      'Porsche': 'assets/brands/porsche-crest.webp', 'Mothercare': 'assets/brands/mothercare.svg', 'Amazon Basics': 'assets/brands/amazon-basics.png',
      'Indian Oil': 'assets/brands/indian-oil.svg', 'PwC': 'assets/brands/pwc.svg',
      // Rediffusion and RX use their site marks.
      'Rediffusion': 'assets/brands/rediffusion.png',
      'RX Global': 'assets/brands/rx-global.svg',
      // from each brand's Wikipedia page (Wikimedia Commons / en.wikipedia uploads)
      'CRED': 'assets/brands/cred-mark.png', 'Dabur': 'assets/brands/dabur.svg', 'Kookaburra': 'assets/brands/kookaburra.png', 'Suroskie': 'assets/brands/suroskie.png', 'Emami': 'assets/brands/emami.png',
      // StoryTV's wordmark and the Narayana Health mark are the files ShopOS shows on its own client wall; Schbang is its hashtag mark
      'StoryTV': 'assets/brands/storytv-wordmark.png', 'Narayana Health': 'assets/brands/narayana-health.svg', 'Schbang': 'assets/brands/schbang.png',
      'Airbnb': 'assets/brands/airbnb.svg',
      // from each brand's own website, supplied by the owner (18 December 2026)
      'Paragon': 'assets/brands/paragon.png', 'Narayana Health Insurance': 'assets/brands/narayana-health-insurance.svg', 'Ajmal Perfumes': 'assets/brands/ajmal-perfumes.svg',
      // Sensodyne: from the end card of the Creatiwe film for the brand
      'Sensodyne': 'assets/brands/sensodyne.png',
      "Levi's": 'assets/brands/levis.svg', 'Nothing': 'assets/brands/nothing.svg',
      // taken from the end card of the brand's own film (media/films): Jockey, Teachmint X, Metabloqs
      'Jockey': 'assets/brands/jockey.png', 'Teachmint': 'assets/brands/teachmint-x.png', 'Metabloqs': 'assets/brands/metabloqs.png', 'WLDD': 'assets/brands/wldd.svg'
    },
    // The brand wall only: the parent Teachmint wordmark (the dial keeps the Teachmint X product mark above)
    wallLogos: { 'Teachmint': 'assets/brands/teachmint.png' },
    // 02 ShopOS deck: each engagement's film (video + poster) and the brand's logo. A logo of null shows the name set in type;
    // `mark` is the small ShopOS asterisk. No film: the card shows the logo large on a plain ground.
    work: {
      // Life at ShopOS: 22 silent seconds made by tools/build_shopos_life.py. Its poster is a team frame; it plays from the start.
      // The Sloosh launch film it replaced here is still on the films page and in the reel.
      'shopos': { clip: Object.assign(own('shopos-life'), { silent: true }) }
    },
    // Career images, most recent job first (placeholders from the current site, confirm with Akshaan)
    // People who shaped his thinking: a picture for each, by name as written in content.js. Empty until they are given.
    // A plain path, or [path, which part of the picture to keep in the card's frame].
    people: {
      'Prof. Amit Karna': V + 'photos/amit-karna.webp', 'Nitin Saluja': V + 'photos/nitin-saluja.webp',
      'Anchal Jain': [V + 'photos/anchal-jain.webp', '46% 30%'], 'Megha Schauwecker': [V + 'photos/megha-schauwecker.webp', '50% 30%'],
      'Marc-André Schauwecker': [V + 'photos/marc-schauwecker.webp', '50% 22%']
    },
    // ShopOS and Creatiwe use his photographs, and Metabloqs uses a frame from its virtual Paris.
    // One entry per job, in content.js order. A plain path is a still. Otherwise an object:
    //   { video, poster }        a short silent loop that plays while its job is the one showing
    //   { src, banner: true, ground }   a wide wordmark shown whole; ground is the CSS background that carries its colours to the frame's edges
    //   { src, badge }           a still with a small brand mark in the corner
    //   { marks: [...] }         brand marks set out in the frame; lead: true for the large ones, note: a word set beside the mark,
    //                            and a mark with no src shows its name in type
    chapters: [
      me('p-6529'),
      { src: 'assets/career/creatiwe-wordmark.webp', banner: true, ground: 'linear-gradient(#deead9 39%, #f2e2c3 50%, #fcd4a4 61%)' },
      { video: V + 'films/career-metabloqs-loop.mp4', poster: V + 'posters/career-metabloqs-loop.webp' },
      { src: photos.vr, badge: 'assets/brands/immersio-labs.webp' },
      { marks: [
        { name: 'Curly Tales', src: 'assets/brands/curly-tales.png', lead: true },
        { name: 'Mashable India', src: 'assets/brands/mashable.svg', note: 'India', lead: true },
        { name: 'IGN India', src: 'assets/brands/ign.svg', note: 'India' },
        { name: 'Hauterrfly', src: 'assets/brands/hauterrfly.png' },
        { name: 'AskMen India', src: 'assets/brands/askmen.webp', note: 'India' }
      ] },
      'assets/career/mirchi-studio.svg'
    ],
    // The first films on the reel. The home page follows these with the remaining library.
    reel: ['cgi-jiomart-1', 'cgi-dabur-gulabari', 'cgi-jiomart-2', 'cgi-dabur-marching', 'cgi-dabur-ram-mandir',
      'cgi-laneige', 'best-fizzix', 'gail-cinematics', 'sp-cerise', 'cgi-metabloqs-retail', 'sp-levis-lifestyle',
      'sp-aristocrat-femme', 'sp-agilitas-25hrs', 'meta-ecloset', 'best-esdee', 'ai-fodl-abluka'],
    // Case cards: a real still where one exists
    // (stills not already used by the dial above, so nothing repeats on the page)
    cases: { 'fizzy-goblet': own('ai-jutti').poster, 'glucon-d': pic('glucon-campaign').sm, 'kookaburra': pic('kookaburra-activation').sm, 'van-heusen': own('ai-vh').poster,
      'bmw-official-renders': pic('bmw-x5x7-zoe').sm, 'teachmint': own('teachmint-x').poster,
      'metabloqs': own('meta-kempinski').poster, 'gail-fire-simulation': own('gail-fire').poster },
    // Education: the art on each record sleeve (made for this site). A place with no entry gets a drawn sleeve.
    sleeves: { 'Prayag Sangeet Samiti': 'assets/edu/music.webp', 'Thapar Institute': 'assets/edu/engineering.webp', 'IIM Ahmedabad': 'assets/edu/iima.webp' },
    // About, How I work: one of his own photographs per principle, in content.js order (none used elsewhere on the page)
    principles: [[me('p-6044'), '50% 50%'], [me('p-2806'), '50% 55%'], [me('p-6690'), '50% 45%'], [me('p-e973f42d'), '50% 35%']],
    // The photo-only scrapbook. Each entry has alternative text and a focal point.
    life: [
      [me('ranbir'), 'Akshaan with Ranbir Kapoor', '55% 48%'],
      [me('northern-lights'), 'Akshaan looking up at the northern lights', '58% 50%'],
      [me('entrepreneur-summit'), 'Akshaan with attendees at the Entrepreneur summit', '50% 35%'],
      [me('studio-group'), 'A behind-the-scenes group photo', '55% 45%'],
      [me('venice'), 'Akshaan beside a canal in Venice', '65% 42%']
    ]
  };
})();
