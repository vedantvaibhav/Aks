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

  window.MEDIA = {
    films: films,
    photos: photos,
    portrait: 'assets/akshaan.webp',                     // the small round photo beside the hello: black and white, cropped from `museum`
    // A photo drops in beside each paragraph of the hero's story, and clears away when
    // the reading moves on. Keyed by paragraph (0 is the first). Each: [photo, shape (tall, wide or square), which part to keep,
    // how much lower to sit, in percent].
    shots: {
      0: [[photos.camera, 'tall']],
      1: [[photos.museum, 'wide', '60% 70%']],
      2: [[photos.summit, 'wide', null, 16]],
      3: [[photos.monitor, 'tall']],
      4: [[photos.vr, 'square', '70% 50%']],
      5: [[photos.team, 'wide', '50% 60%']],
      6: [[photos.techsparks, 'square', '60% 40%']]
    },
    showreelVimeo: '1149425273',
    showreel: films.music.final,
    // Ring icon art: a poster, or a glyph class (see .g-* in site.css)
    // Brand logos (official marks, from Wikimedia Commons and the Katalog site). A brand with no entry shows its name in type.
    logos: {
      'Prime Video': 'assets/brands/prime-video.svg', 'SHEIN': 'assets/brands/shein.svg', 'Van Heusen': 'assets/brands/van-heusen.png',
      'BMW': 'assets/brands/bmw.svg', 'LEGO': 'assets/brands/lego.svg', "L'Oréal": 'assets/brands/loreal.svg', 'Samsung': 'assets/brands/samsung.svg',
      'Porsche': 'assets/brands/porsche.svg', 'Mothercare': 'assets/brands/mothercare.svg', 'Amazon Basics': 'assets/brands/amazon-basics.png',
      'Indian Oil': 'assets/brands/indian-oil.svg', 'Coca-Cola': 'assets/brands/coca-cola.svg', 'PwC': 'assets/brands/pwc.svg', 'Accenture': 'assets/brands/accenture.svg'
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
    // null leaves an empty frame: those two jobs have no photo of their own yet (the ones tried there are in About)
    chapters: [photos.monitor, photos.stage, null, photos.vr, photos.techsparks, null],
    // Dial cards, by brand
    dial: {
      'Prime Video': films.music.final, 'SHEIN': films.menswear.final, 'Van Heusen': films.party.final,
      'Fizzy Goblet': films.footwear.final, 'Samsung': { poster: photos.vr }
    },
    // Reel bento: [clip, label]
    reel: [
      [films.empire.eps[1], 'AI drama'], [films.party.bts, 'On set'], [films.menswear.final, 'Generated'], [films.phoenix.eps[0], 'AI drama'], [films.earbuds.final, 'Hybrid'],
      [films.footwear.bts, 'VFX'], [films.previz.final, 'Previz'], null, [films.witch.eps[2], 'AI drama'], [films.music.final, 'Music video'],
      [films.witch.eps[0], 'AI drama'], [films.footwear.final, 'VFX'], null, [films.party.final, 'Hybrid'], [films.phoenix.eps[2], 'AI drama']
    ],
    reelHero: films.party.final,
    // Case cards: a real still where one exists
    cases: { 'fizzy-goblet': films.footwear.final.poster, 'van-heusen': films.party.final.poster },
    // Education: the art on each record sleeve (made for this site). A place with no entry gets a drawn sleeve.
    sleeves: { 'Prayag Sangeet Samiti': 'assets/edu/music.webp', 'Thapar Institute': 'assets/edu/engineering.webp', 'IIM Ahmedabad': 'assets/edu/iima.webp' },
    // About: the photographs pinned up. [photo, caption, which part to keep]
life: [
      [photos.camera, 'Film sets'], [photos.aurora, 'Chasing the aurora', '60% 60%'], [photos.team, 'The team', '50% 60%'],
      [photos.mountains, 'Mountains, often'], [photos.museum, 'Museums, always', '70% 60%']
    ]
  };
})();
