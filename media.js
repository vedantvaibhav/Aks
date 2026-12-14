/* Media map. Film clips come from the ShopOS films showcase; photos from the current imaginedbyakshaan.com.
   Swap any entry here without touching layout code. */
(function () {
  var S = 'https://cdn.pro.shopos.ai/';
  var W = 'https://cdn.prod.website-files.com/693c474fd12dfd536c91222f/';
  function clip(v, p) { return { video: S + v + '.mp4', poster: S + p + '.jpg' }; }
  function eps(list) { return list.map(function (x) { return Object.assign(clip(x[0], x[1]), { dur: x[2] }); }); }

  var films = {
    party: { bts: clip('Iqm44iGoAIY', 'yLzQzZPprxF'), final: clip('LwNQW2HqBfb', '3gacEYNMqkN') },
    earbuds: { final: clip('ooMu2pcuToZ', 'zregD89WR8I') },
    footwear: { bts: clip('Ss3koR29AZx', 'kzIJ6wfgq3r'), final: clip('XvqLdohwIMI', 'Uh7EpA9dLxZ') },
    menswear: { final: clip('bdVTiNvKMbm', '3knwtpaogRt') },
    music: { final: Object.assign(clip('HXjFNKvUisB', 'iCKUQVcyCzA'), { zoom: 1.14 }) },     // zoom: this film has black bands top and bottom; enlarge it past them wherever it shows
    previz: { final: clip('945Md2M8Enx', 'bZDYA9XAvVm') },
    empire: { eps: eps([['Iig8Gigkw8B', 'xyZfQYlZovW', '1:42'], ['VyNguviwf6i', 'pW27fdVmpwJ', '1:52'], ['nCCncPIjh9J', '8XECBRWsCSe', '1:04'], ['rsh2jjWasmP', 'gPLKyjEyRCH', '1:39']]) },
    phoenix: { eps: eps([['SJQMlAilZid', 'X5CJIwkffs8', '1:41'], ['1evWIw5b4YQ', 'sE95pLpwIE2', '1:37'], ['MWTfiPtYUg7', 'unNedvxYpi6', '1:32'], ['awFhoWi2cte', 'Tmf3DzB3QYk', '1:23']]) },
    witch: { eps: eps([['s7WkKgGfMAu', 'xWBIjZu1xjH', '1:14'], ['GfQxFA2TeDU', 'lZ7Fflkx874', '2:18'], ['p7hoXytxvsF', 'qaKRdCGitAH', '1:27'], ['TRCnAZV7uUU', 'nL195J8FtsZ', '1:56']]) }
  };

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
     posters/<key>.webp (loads with the page), previews/<key>.mp4 (6 s, silent, on hover) and films/<key>.mp4 (720p, on click).
     To move them to a CDN later, change V and nothing else. LIB is written by the encode script: [seconds, width, height]. */
  var R = (document.body && document.body.getAttribute('data-root')) || '';
  var V = R + 'media/';
  var LIB = {
    'acadally-fiber': [306.4, 1280, 720], 'acadally-food': [286.0, 1280, 720], 'ai-cee': [17.1, 1702, 720],
    'ai-fashion-01': [40.7, 1700, 720], 'ai-fodl-01': [45.3, 1700, 720], 'ai-fodl-abluka': [38.3, 720, 1280],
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
    'sp-shein-1': [20.0, 720, 1280], 'sp-sloosh-micro-drama': [136.9, 1280, 720], 'sp-stacie-jeans': [12.4, 720, 1280],
    'sp-thanksgiving': [23.9, 720, 1280], 'sp-van-heusen-diwali': [100.9, 720, 1280], 'sp-video-1': [21.9, 720, 1280],
    'sp-video-1b': [17.2, 720, 1280], 'teachmint-x': [96.8, 1280, 720], 'teachmint-x2': [41.2, 1280, 720]
  };
  var PICS = {
    'bmw-bts': [1800, 980], 'bmw-i3': [1200, 1500], 'bmw-white-blue': [1800, 1012], 'bmw-x3x5x7': [1800, 1350], 'bmw-x5x7-zoe': [1800, 1012],
    'bmw-x5x7': [1800, 1350], 'bmw-x7': [1800, 1012], 'pe-wa-img-1': [712, 590], 'pe-wa-img-2': [712, 1315], 'pe-wa-img-3': [1600, 900],
    'pe-wa-img-4': [1188, 1325]
  };
  function mmss(t) { t = Math.round(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function own(k) {
    var e = LIB[k];
    if (!e) { var q = k.split('.'), f = films[q[0]]; return f ? (q[1] ? f[q[1]] : (f.final || f)) : null; }   // a ShopOS showcase film works too: 'footwear', 'footwear.bts'
    return { video: V + 'films/' + k + '.mp4', preview: V + 'previews/' + k + '.mp4', poster: V + 'posters/' + k + '.webp', dur: mmss(e[0]), w: e[1], h: e[2], v: e[2] > e[1] };
  }
  function me(k) { return V + 'photos/' + k + '-sm.webp'; }   // his own photographs (the PERSONAL PHOTOS folder), 720 px
  function pic(k) { return { src: V + 'photos/' + k + '.webp', sm: V + 'photos/' + k + '-sm.webp', w: (PICS[k] || [])[0], h: (PICS[k] || [])[1] }; }

  window.MEDIA = {
    films: films,
    own: own,
    pic: pic,
    lib: LIB,
    photos: photos,
    portrait: 'assets/akshaan.webp',                     // the small round photo beside the hello: black and white, cropped from `museum`
    // A photo drops in beside each paragraph of the hero's story, and clears away when
    // the reading moves on. Keyed by paragraph (0 is the first). Each: [photo, shape (tall, wide or square), which part to keep,
    // how much lower to sit, in percent].
    // Each photo appears once on the page: the journey, the career years and About each have their own.
    shots: {
      0: [[me('p-3054'), 'tall', '50% 40%']],          // a theatre: stories
      1: [[me('p-iap8674'), 'wide', '50% 45%']],       // IIM Ahmedabad
      2: [[me('p-1595'), 'wide', '50% 35%']],          // a summit stage: entrepreneurship
      3: [[me('p-5187'), 'tall', '50% 45%']],          // the team he built
      4: [[me('p-2011'), 'square', '50% 55%']],        // Florence: a renaissance
      5: [[me('p-6044'), 'wide', '50% 50%']]           // a room where people do their best work
    },
    showreelVimeo: '1149425273',
    showreel: films.music.final,
    // Ring icon art: a poster, or a glyph class (see .g-* in site.css)
    // Brand logos (official marks, from Wikimedia Commons and the Katalog site). A brand with no entry shows its name in type.
    logos: {
      'Prime Video': 'assets/brands/prime-video.svg', 'SHEIN': 'assets/brands/shein.svg', 'Van Heusen': 'assets/brands/van-heusen.png',
      'BMW': 'assets/brands/bmw.svg', 'LEGO': 'assets/brands/lego.svg', "L'Oréal": 'assets/brands/loreal.svg', 'Samsung': 'assets/brands/samsung.svg',
      'Porsche': 'assets/brands/porsche.svg', 'Mothercare': 'assets/brands/mothercare.svg', 'Amazon Basics': 'assets/brands/amazon-basics.png',
      'Indian Oil': 'assets/brands/indian-oil.svg', 'PwC': 'assets/brands/pwc.svg'
    },
    // 02 ShopOS deck: each engagement's film (video + poster) and the brand's logo. A logo of null shows the name set in type;
    // `mark` is the small ShopOS asterisk. No film: the card shows the logo large on a plain ground.
    work: {
      'shopos-films': { clip: films.music.final, mark: true },
      'ai-dramas': { clip: films.empire.eps[0], mark: true },
      'van-heusen': { clip: films.party.final, logo: 'assets/brands/van-heusen.png' },
      'shein': { clip: films.menswear.final, logo: 'assets/brands/shein.png' },
      'fizzy-goblet': { clip: films.footwear.final, logo: null },
      'amazon-basics': { clip: null, logo: 'assets/brands/amazon-basics.png' }
    },
    // Career images, most recent job first (placeholders from the current site, confirm with Akshaan)
    // People who shaped his thinking: a picture for each, by name as written in content.js. Empty until they are given.
    people: {},
    // ShopOS, Creatiwe and TechSparks (Fork Media) from his own photos; Metabloqs a frame from its virtual Paris;
    // Radio Mirchi has no picture of its own, so it gets the chrome figure
    chapters: [me('p-6529'), me('p-2949'), own('meta-metabloqs-2').poster, photos.vr, me('p-c11164c7'), photos.chrome],
    // Dial cards, by brand
    dial: {
      'Prime Video': films.music.final, 'SHEIN': own('sp-shein-1'), 'Van Heusen': own('sp-van-heusen-diwali'),
      'Fizzy Goblet': films.footwear.final, 'BMW': { poster: pic('bmw-x7').sm }, "Levi's": own('sp-levis-editorial'),
      'Nothing': own('sp-nothing-teaser'), 'Jockey': own('sp-jockey'), 'Teachmint': own('teachmint-x2'), 'Metabloqs': own('cgi-metabloqs-paris')
    },
    // Reel bento: [clip, label]
    reel: [
      [films.empire.eps[1], 'AI drama'], [films.party.bts, 'On set'], [films.menswear.final, 'Generated'], [films.phoenix.eps[0], 'AI drama'], [films.earbuds.final, 'Hybrid'],
      [films.footwear.bts, 'VFX'], [films.previz.final, 'Previz'], null, [films.witch.eps[2], 'AI drama'], [films.music.final, 'Music video'],
      [films.witch.eps[0], 'AI drama'], [films.footwear.final, 'VFX'], null, [films.party.final, 'Hybrid'], [films.phoenix.eps[2], 'AI drama']
    ],
    reelHero: films.party.final,
    // Case cards: a real still where one exists
    // (stills not already used by the dial above, so nothing repeats on the page)
    cases: { 'fizzy-goblet': films.footwear.final.poster, 'van-heusen': films.party.final.poster,
      'bmw-official-renders': pic('bmw-x5x7-zoe').sm, 'teachmint': own('teachmint-x').poster,
      'metabloqs': own('meta-kempinski').poster, 'gail-fire-simulation': own('gail-walkthrough').poster },
    // Education: the art on each record sleeve (made for this site). A place with no entry gets a drawn sleeve.
    sleeves: { 'Prayag Sangeet Samiti': 'assets/edu/music.webp', 'Thapar Institute': 'assets/edu/engineering.webp', 'IIM Ahmedabad': 'assets/edu/iima.webp' },
    // About, How I work: one of his own photographs per principle, in content.js order (none used elsewhere on the page)
    principles: [[me('p-2148'), '50% 40%'], [me('p-2806'), '50% 55%'], [me('p-6690'), '50% 45%'], [me('p-e973f42d'), '50% 35%']],
    // About: the photographs pinned up. [photo, caption, which part to keep]
life: [
      [photos.camera, 'Film sets'], [photos.aurora, 'Chasing the aurora', '60% 60%'], [me('p-3132'), 'The team', '50% 55%'],
      [me('p-1651'), 'Mountains, often', '50% 60%'], [photos.museum, 'Museums, always', '70% 60%']
    ]
  };
})();
