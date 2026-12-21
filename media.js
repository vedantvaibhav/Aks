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
    'sp-thanksgiving': [23.9, 720, 1280], 'sp-van-heusen-diwali': [100.9, 720, 1280], 'vh-pujo': [74.2, 720, 1280], 'kookaburra-sound': [77.2, 1280, 720], 'sp-video-1': [21.9, 720, 1280],
    'sp-video-1b': [17.2, 720, 1280], 'teachmint-x': [96.8, 1280, 720], 'teachmint-x2': [41.2, 1280, 720],
    'shopos-story': [29, 1280, 720], 'shopos-studios': [12, 1200, 800]
  };
  var PICS = {
    'bmw-bts': [1800, 980], 'bmw-i3': [1200, 1500], 'bmw-white-blue': [1800, 1012], 'bmw-x3x5x7': [1800, 1350], 'bmw-x5x7-zoe': [1800, 1012],
    'bmw-x5x7': [1800, 1350], 'bmw-x7': [1800, 1012], 'pe-wa-img-1': [712, 590], 'pe-wa-img-2': [712, 1315], 'pe-wa-img-3': [1600, 900],
    'pe-wa-img-4': [1188, 1325], 'kookaburra-activation': [1600, 898], 'glucon-campaign': [1120, 640], 'amazon-brandos-workflow': [1200, 680], 'amazon-brandos-tile': [1600, 900],
    'rockwell-emulate3d': [1280, 720], 'rockwell-apotea': [1600, 668], 'rockwell-workstation': [1455, 1050],
    'glucon-sb-dance': [1440, 765], 'glucon-sb-cycling': [1440, 765], 'glucon-sb-commute': [1440, 765], 'glucon-sb-park': [1440, 765], 'glucon-plan-park': [1440, 765], 'glucon-plan-dance': [1440, 765], 'metabloqs-paris': [1200, 900]
  };
  function mmss(t) { t = Math.round(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  var posterTimes = { 'shopos-life': 0, 'shopos-story': 0, 'shopos-studios': 0, 'ai-jutti': 42.28, 'ai-rhea': 14.47, 'glucon-dance': 4.65, 'teachmint-x': 22.34, 'gail-fire': 16.81 };
  function own(k) {
    var e = LIB[k];
    if (!e) return null;
    // Start in-place playback at the poster frame. Most posters use the 30% mark.
    return { video: V + 'films/' + k + '.mp4', preview: V + 'previews/' + k + '.mp4', poster: V + 'posters/' + k + '.webp', dur: mmss(e[0]), at: posterTimes[k] ?? Math.round(e[0] * 3) / 10, w: e[1], h: e[2], v: e[2] > e[1] };
  }
  /* Films hosted elsewhere, for the Films page. STUDIO: Creatiwe's own studio site, which keeps a short silent preview
     of each film ([preview file, seconds of the full film or null, width, height, Vimeo id or id/hash or null]); the full
     film opens from Vimeo. Bengaluru FC has the preview only: the full-film link on the studio site points elsewhere.
     YT: films on YouTube ([seconds, title on YouTube]); a poster here, the film opens from YouTube. */
  var STUDIO = {
    'sensodyne': ['66295f7a23d574a38a78ace8_2F665769838d0467be958ca530_CreatiweStudio_20x_20Sensodyne_20Di_c9dbd0a4.mp4', null, 1280, 720, '951593306'],
    'leila': ['66295f7a23d574a38a78ace8_2F6657d8e56730ec92af50bc9e_CreatiweStudio_20x_20Netflix_20-_20_4f1c428c.mp4', 132, 1280, 720, '951593356'],
    'tata': ['66295f7a23d574a38a78ace8_2F6657db6861d307407e116389_Creatiwe-Studio_20x_20Tata_20-_20Ne_b2f0702a.mp4', 301, 1280, 720, '951727359'],
    'lexus': ['66295f7a23d574a38a78ace8_2F6657d9fe61d307407e104373_CreatiweStudio_20x_20Lexus_20India__d618a42f.mp4', null, 1280, 720, '951592938'],
    'bmw-joytown': ['66295f7a23d574a38a78ace8_2F6657dbdceea83a568c539b28_CreatiweStudio_20x_20BMW_20India_20_ca3479e0.mp4', 99, 1280, 720, '951724065/1ff91324d2'],
    'bengaluru-fc': ['66295f7a23d574a38a78ace8_2F6657dc819277c2f00e1663ba_CreatiweStudio_20x_20Bengaluru_20FC_ada6099c.mp4', null, 1280, 720, null],
    'ola': ['66295f7a23d574a38a78ace8_2F6657de0649d97e75cdea8ce4_CreatiweStudio_20x_20Ola_20_20Speak_26f8cbdf.mp4', null, 1280, 720, '951592809'],
    'mahindra': ['66295f7a23d574a38a78ace8_2F6657dc370fc77350fa87878f_Creatiwe-Studio_20x_20Mahindra_20-__d7e00778.mp4', 30, 1280, 720, '951727620'],
    'amrit-ramnath': ['66295f7a23d574a38a78ace8_2F6657dcfdd5082bf627c34507_CreatiweStudio_20x_20Amrit_20Ramnat_6f79cd67.mp4', null, 1280, 675, '951593043'],
    'techno-fest': ['66295f7a23d574a38a78ace8_2F69f32334d20f4ed12e9d1225_ai_video_a_mp4.mp4', 87.6, 894, 720, null],
    'ai-music-video': ['66295f7a23d574a38a78ace8_2F694e2876aaf8efbd4303eaf5_AI_20MUSIC_20VIDEO_mp4.mp4', 17.1, 1280, 542, null],
    'history-tv': ['66295f7a23d574a38a78ace8_2F6657df2d49d97e75cdeb4297_Creatiwe-Studio_20x_20History_2018__5982920d.mp4', 96, 1280, 720, '951727208'],
    'kirloskar': ['66295f7a23d574a38a78ace8_2F6657df7de136e05165b2df2d_CreatiweStudio_20x_20Kirloskar_20Oi_0e9a6ae2.mp4', null, 1280, 720, '951592872']
  };
  var YT = { '4OdqGicOt8M': 112, 'X811HnD3-n8': 50, 'Qp3NQcOXTww': 56, 'olHwsCtQUWY': 37, 'vowvYi1YxEU': 33, 'm3zuFnbaNoE': 30, 'IjD4HPCin6M': 181 };
  // previews with black bars cut into the frame: scaled up just enough to lose them (the posters are cropped to match)
  var BARS = { 'bengaluru-fc': 1.125, kirloskar: 1.12, mahindra: 1.085, ola: 1.125, sensodyne: 1.067 };
  function studio(k) {
    var e = STUDIO[k]; if (!e) return null;
    return { video: 'https://studio.creatiwe.in/videos/' + e[0], poster: V + 'posters/studio-' + k + '.webp', dur: e[1] ? mmss(e[1]) : '', at: 0,
      w: e[2], h: e[3], v: e[3] > e[2], vimeo: e[4], silent: true, zoom: BARS[k], source: 'https://studio.creatiwe.in/work/work-c/index.html' };
  }
  function yt(id) {
    if (!(id in YT)) return null;
    return { video: null, poster: V + 'posters/youtube-' + id + '.webp', dur: mmss(YT[id]), at: 0, w: 1280, h: 720, v: false, youtube: id };
  }
  function anyFilm(k) { return own(k) || (/^studio:/.test(k) ? studio(k.slice(7)) : /^yt:/.test(k) ? yt(k.slice(3)) : null); }
  function me(k) { return V + 'photos/' + k + '-sm.webp'; }   // his own photographs (the PERSONAL PHOTOS folder), 720 px
  function pic(k) { return { src: V + 'photos/' + k + '.webp', sm: V + 'photos/' + k + '-sm.webp', w: (PICS[k] || [])[0], h: (PICS[k] || [])[1] }; }

  window.MEDIA = {
    films: {},                      // the old ShopOS-website clips are gone; every film is in LIB (own)
    own: anyFilm,
    dialLoop: function (key, film, hasAudio) {
      return Object.assign({}, film, {
        video: V + 'previews/' + key + '.mp4',
        poster: V + 'posters/' + key + '.webp',
        at: 0, dur: '', silent: !hasAudio, full: !hasAudio && film && film.video ? film : null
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
      0: [[me('p-6953'), 'wide', '55% 45%'], [me('p-3054'), 'tall', '50% 40%']],              // on set; a theatre: the films
      1: [[me('techsparks-conversation'), 'tall', '50% 43%'], [me('p-1595'), 'wide', '50% 40%']],   // summit stages: where storytelling meets the business
      2: [[me('p-e973f42d'), 'tall', '50% 42%'], [me('iima-arrival'), 'tall', '50% 60%']],     // IIM Ahmedabad: at the lectern, arriving (beside the words)
      3: [[me('p-6572'), 'wide', '62% 50%'], [me('p-8336'), 'tall', '50% 32%'], [me('p-6044'), 'wide', '50% 45%']]   // the teams: things you can watch, try or hold
    },
    // The small computer on the first screen: his own photographs (720 x 476), shown on its screen as they are
    // No picture here is shown anywhere else on the page (vedant, 19 December 2026): the IIM, Venice, aurora, beach and lectern frames live in the story, the books and the scrapbook
    mac: ['mc-7009', 'mc-2543', 'mc-2806', 'mc-0903', 'mc-northern-lights', 'mc-2011', 'mc-dolomites', 'mc-1651', 'mc-6690', 'mc-coffee', 'mc-3066', 'mc-bergen'].map(function (k) { return V + 'photos/' + k + '.webp'; }),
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
      'Prime Video': 'assets/brands/prime-video.svg', 'SHEIN': 'assets/brands/shein.svg', 'Van Heusen': 'assets/brands/van-heusen.png', 'Aditya Birla Group': 'assets/brands/aditya-birla-group.webp',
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
      // Life at ShopOS: 22 silent seconds made by tools/build_shopos_life.py; then the Sloosh film, the team, and the studios' cards
      'shopos': { clip: Object.assign(own('shopos-life'), { silent: true }) },
      'team': { pic: 'assets/shopos/team.webp' },
      'sloosh': { clip: own('sp-sloosh-micro-drama') },
      'studios': { pic: 'assets/shopos/studios.webp?v=2' }
    },
    // Career images, most recent job first (placeholders from the current site, confirm with Akshaan)
    // People who shaped his thinking: a picture for each, by name as written in content.js. Empty until they are given.
    // A plain path, or [path, which part of the picture to keep in the card's frame].
    people: {
      'Ranbir Kapoor': [V + 'photos/ranbir-sm.webp', '55% 40%'],
      'Prof. Amit Karna': V + 'photos/amit-karna.webp', 'Nitin Saluja': V + 'photos/nitin-saluja.webp',
      'Anchal Jain': [V + 'photos/anchal-jain.webp', '46% 4%', 1.3],      // a third value brings the portrait in closer
      'Megha Schauwecker': [V + 'photos/megha-schauwecker.webp', '50% 30%'],
      'Marc-André Schauwecker': [V + 'photos/marc-schauwecker.webp', '50% 22%'],
      'Chitra Malik': [V + 'photos/chitra-malik.webp', '50% 22%']
    },
    // ShopOS and Creatiwe use his photographs, and Metabloqs uses a frame from its virtual Paris.
    // One entry per job, in content.js order. A plain path is a still. Otherwise an object:
    //   { video, poster }        a short silent loop that plays while its job is the one showing
    //   { src, banner: true, ground }   a wide wordmark shown whole; ground is the CSS background that carries its colours to the frame's edges
    //   { src, badge }           a still with a small brand mark in the corner
    //   { src, wide, logo, alt } wide: a 16:9 frame; logo: a mark laid over the photo's upper-left corner; alt: its description
    //   { marks: [...] }         brand marks set out in the frame; lead: true for the large ones, note: a word set beside the mark,
    //                            and a mark with no src shows its name in type
    chapters: [
      me('p-6529'),
      // the backstage group photo at 16:9, the standalone Creatiwe symbol in its clear upper-left corner
      { src: V + 'photos/p-2949-sm.webp', wide: true, logo: 'assets/brands/creatiwe-mark.webp', alt: 'Creatiwe Global team gathered backstage' },
      { src: 'assets/career/metabloqs-paris.webp', wide: true, alt: 'Virtual Paris in Metabloqs, with the Eiffel Tower and hot-air balloons' },
      { src: photos.vr, alt: 'A person in a headset among floating AR panels' },
      { src: 'assets/career/fmg-fiction.webp', alt: 'Fork Media Group, Head of Fiction: Curly Tales, Mashable India, IGN India, Hauterfly, AskMen India' },
      { src: 'assets/career/mirchi-studio.webp', alt: 'A Radio Mirchi studio: microphones over a yellow desk' }
    ],
    // The first films on the reel. The home page follows these with the remaining library.
    reel: ['cgi-jiomart-1', 'cgi-dabur-gulabari', 'cgi-jiomart-2', 'cgi-dabur-marching', 'cgi-dabur-ram-mandir',
      'cgi-laneige', 'best-fizzix', 'gail-cinematics', 'sp-cerise', 'cgi-metabloqs-retail', 'sp-levis-lifestyle',
      'sp-aristocrat-femme', 'sp-agilitas-25hrs', 'meta-ecloset', 'best-esdee', 'ai-fodl-abluka'],
    // AI solutions and R&D: the stills on the arc, by brand (each tab deals one from each of its brands in turn). Stills from
    // the brand's own films and case study pages, never a poster or photo the home page already shows, so nothing repeats:
    // the frames in media/photos/machinery are taken from each film away from its poster frame. Amazon Basics has none yet, so it only has a workflow.
    machinery: {
      'van-heusen': [
        { src: V + 'photos/machinery/vh-90.webp', cap: "Diwali film, family" },
        { src: V + 'photos/machinery/vh-pujo-40.webp', cap: "Durga Puja film" },
        { src: V + 'photos/machinery/vh-42.webp', cap: "Diwali film, diyas" },
        { src: V + 'photos/machinery/vh-pujo-66.webp', cap: "Durga Puja, family" },
        { src: V + 'photos/machinery/vh-66.webp', cap: "Diwali film, store visit" },
        { src: V + 'photos/machinery/vh-97.webp', cap: "Retailer end card" }
      ],
      'gail-fire-simulation': [
        { src: V + 'photos/machinery/gail-1.webp', cap: "Fire training module" },
        { src: V + 'photos/machinery/gail-2.webp', cap: "Oil rig crane" },
        { src: V + 'photos/machinery/gail-3.webp', cap: "Turn off the gas" },
        { src: V + 'photos/machinery/gail-4.webp', cap: "Interactive walkthrough" },
        { src: V + 'photos/machinery/gail-5.webp', cap: "Flash vapour tanks" },
        { src: V + 'photos/machinery/gail-6.webp', cap: "Control valve" },
        { src: V + 'photos/machinery/gail-7.webp', cap: "Rig cinematics" }
      ],
      'metabloqs': [
        { src: V + 'photos/machinery/meta-2.webp', cap: "Virtual store" },
        { src: V + 'photos/machinery/meta-1.webp', cap: "Virtual mall" },
        { src: V + 'photos/machinery/meta-3.webp', cap: "Avatar in virtual Paris" },
        { src: V + 'photos/machinery/meta-5.webp', cap: "Streets of virtual Paris" },
        { src: V + 'photos/machinery/meta-4.webp', cap: "Virtual event" },
        { src: V + 'photos/machinery/meta-6.webp', cap: "Virtual stadium" }
      ],
      'peter-england': [
        { src: V + 'photos/machinery/pe-6.webp', cap: "Stool reel" },
        { src: V + 'photos/machinery/pe-4.webp', cap: "Vapour Tee" },
        { src: V + 'photos/pe-wa-img-3.webp', cap: "Vapour Tee store render" },
        { src: V + 'photos/machinery/pe-1.webp', cap: "Launch film frame" },
        { src: V + 'photos/pe-wa-img-4.webp', cap: "ARQ storefront render" },
        { src: V + 'photos/machinery/pe-2.webp', cap: "Lifestyle frame" }
      ],
      'shein': [
        { src: V + 'photos/shein/burgundy-after-4.webp', cap: "Quarter-zip pullover" },
        { src: V + 'photos/shein/red-after-1.webp', cap: "Off-shoulder sweatshirt" },
        { src: V + 'photos/shein/charcoal-after-5.webp', cap: "Oversized hoodie" },
        { src: V + 'photos/shein/blackmix-after-1.webp', cap: "Colour-block crop hoodie" },
        { src: V + 'photos/shein/green-after-1.webp', cap: "Off-shoulder draped top" },
        { src: V + 'photos/shein/yellow-after-3.webp', cap: "Graphic crop tee" },
        { src: V + 'photos/shein/beige-after-5.webp', cap: "Wide-leg trousers" },
        { src: V + 'photos/shein/olive-after-2.webp', cap: "Draped top, olive" }
      ],
      'fizzy-goblet': [
        { src: V + 'photos/machinery/fizzy-1.webp', cap: "AI palace hall" },
        { src: V + 'photos/machinery/fizzy-2.webp', cap: "Kareena Kapoor Khan" },
        { src: V + 'photos/machinery/fizzy-3.webp', cap: "The jutti" },
        { src: V + 'posters/fizzy-comparison.webp', cap: "Plate vs AI VFX" },
        { src: V + 'photos/machinery/fizzy-4.webp', cap: "The bride" },
        { src: V + 'photos/machinery/fizzy-5.webp', cap: "The tug of war" }
      ],
      'bmw-official-renders': [
        { src: V + 'photos/bmw-x3x5x7.webp', cap: "X3, X5, X7 by the sea" },
        { src: V + 'photos/bmw-x5x7.webp', cap: "X5 and X7 at dusk" },
        { src: V + 'photos/bmw-x7.webp', cap: "X7 in a showroom" },
        { src: V + 'photos/bmw-white-blue.webp', cap: "Saloons, white and blue" },
        { src: V + 'photos/bmw-i3.webp', cap: "Saloon under a bridge" }
      ],
      'diljit-dosanjh': [
        { src: V + 'photos/machinery/joytown-1.webp', cap: "Drift show" },
        { src: V + 'photos/joytown-aftermovie.webp', cap: "The aftermovie" },
        { src: V + 'photos/machinery/joytown-2.webp', cap: "JOYTOWN crowd" }
      ],
      'glucon-d': [
        { src: V + 'photos/machinery/glucon-1.webp', cap: "The Dancers" },
        { src: V + 'photos/machinery/glucon-2.webp', cap: "Cyclists" },
        { src: V + 'photos/machinery/glucon-3.webp', cap: "Office Commute" },
        { src: V + 'photos/machinery/glucon-4.webp', cap: "The Park" },
        { src: V + 'photos/machinery/glucon-5.webp', cap: "Office Commute, at home" },
        { src: V + 'photos/machinery/glucon-6.webp', cap: "The Dancers, together" }
      ],
      'kookaburra': [
        { src: V + 'posters/kookaburra-jos-buttler-ucc.webp', cap: "Jos at UCC Academy" },
        { src: V + 'posters/kookaburra-jake-fraser-mcgurk-tokas.webp', cap: "Jake at Tokas Academy" },
        { src: V + 'posters/kookaburra-jos-buttler-intro.webp', cap: "Get to know Jos" },
        { src: V + 'photos/kookaburra-storefront-homepage.webp', cap: "Storefront homepage" },
        { src: V + 'photos/kookaburra-storefront-collection.webp', cap: "Cricket bats collection" },
        { src: V + 'photos/kookaburra-storefront-product.webp', cap: "Shadow Pro product page" }
      ],
      'teachmint': [
        { src: V + 'photos/machinery/tm-1.webp', cap: "Classroom film" },
        { src: V + 'photos/machinery/tm-3.webp', cap: "Space station lesson" },
        { src: V + 'photos/machinery/tm-2.webp', cap: "In the classroom" },
        { src: V + 'photos/machinery/tm-5.webp', cap: "4K camera" },
        { src: V + 'photos/machinery/tm-4.webp', cap: "Teachmint X2" }
      ]
    },
    // Case cards: a real still where one exists
    // (stills not already used by the dial above, so nothing repeats on the page)
    cases: { 'fizzy-goblet': own('ai-jutti').poster, 'glucon-d': pic('glucon-campaign').sm, 'kookaburra': pic('kookaburra-activation').sm, 'van-heusen': own('ai-vh').poster,
      'bmw-official-renders': pic('bmw-x5x7-zoe').sm, 'teachmint': own('teachmint-x').poster,
      'metabloqs': own('meta-kempinski').poster, 'gail-fire-simulation': own('gail-fire').poster },
    // Cases on the home page: a short silent loop over the cover (previews/<key>.mp4, posters/<key>.webp)
    caseLoops: { 'van-heusen': 'case-van-heusen', 'glucon-d': 'case-glucon-d', 'fizzy-goblet': 'case-fizzy-goblet', 'gail-fire-simulation': 'case-gail-fire-simulation', 'bmw-official-renders': 'bmw-render-dial' },
    // Education: the art on each record sleeve (made for this site). A place with no entry gets a drawn sleeve.
    sleeves: { 'Prayag Sangeet Samiti': 'assets/edu/music.webp', 'Thapar Institute': 'assets/edu/engineering.webp', 'IIM Ahmedabad': 'assets/edu/iima.webp' },
    // The photo-only scrapbook. Each entry has alternative text and a focal point.
    life: [
      [me('northern-lights'), 'Akshaan looking up at the northern lights', '58% 50%'],
      [me('p-2945'), 'A selfie with Rajkummar Rao', '50% 40%'],
      [me('venice'), 'Akshaan beside a canal in Venice', '65% 42%'],
      [me('studio-group'), 'A behind-the-scenes group photo with Nawazuddin Siddiqui', '50% 12%'],
      [me('p-3132'), 'A night out with friends', '50% 45%'],      // the designer's pick for the pinned centre; Ranbir's photo is on his testimonial card
      [me('p-6217'), 'Akshaan on a snowy beach', '50% 60%']
    ]
  };
})();
