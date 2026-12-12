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
    music: { final: clip('HXjFNKvUisB', 'iCKUQVcyCzA') },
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
    showreelVimeo: '1149425273',
    showreel: films.music.final,
    portrait: photos.camera,
    shoposMark: 'assets/shopos-mark.svg',
    shoposLoop: films.earbuds.final,
    // small pictures set inside the introduction's text
    inline: {
      films: [films.party.final.poster, films.menswear.final.poster, films.footwear.final.poster, films.music.final.poster],
      culture: photos.team,
      me: photos.mountains
    },
    // a project still for the brand wall, where one exists
    brandStills: {
      'Prime Video': films.music.final.poster, 'SHEIN': films.menswear.final.poster,
      'Van Heusen': films.party.final.poster, 'Fizzy Goblet': films.footwear.final.poster
    },
    // the four homepage films: clip per id in CONTENT.reel.items
    reel: { menswear: films.menswear.final, party: films.party.final, empire: films.empire.eps[0], footwear: films.footwear.final },
    cases: { 'van-heusen': films.party.final.poster },
    // career posters: a real photo where one fits the job, otherwise the poster is typographic
    posters: { shopos: films.previz.final.poster, creatiwe: photos.stage, fork: photos.monitor },
    // Outside the brief: [photo, caption]. A null photo is an empty slot waiting for the real picture.
    life: [
      [photos.team, 'The team'], [photos.mountains, 'In the mountains'], [null, 'The golden retriever', 'dog'], [photos.museum, 'At the museum'],
      [photos.aurora, 'Northern lights'], [photos.stage, 'On stage'], [null, 'Guitar and music'], [photos.summit, 'Tech & Innovation Summit, 2023'], [null, 'College']
    ]
  };
})();
