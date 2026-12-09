# Imagined by Akshaan

Portfolio site for Akshaan Kumar, creative director and creative technologist. It is a static site with no build step.

## Run it locally

```bash
python3 -m http.server 4321
```

Then open http://localhost:4321.

## What's where

- `index.html`: the home page, including the terminal intro.
- `films.html`: the films page.
- `content.js`: all the copy, including Cue's lines and outfits.
- `media.js`: links to film, image and showreel media.
- `js/cue.js`: Cue, the chrome guide (WebGL liquid chrome, SVG face and outfits, seat following, sound and voice).
- `js/app.js`: page behaviour (intro, carousel, reel, dial, chapters, films).
- `css/site.css`: styles.
- `voice/`: Cue's recorded lines, with `manifest.js` mapping each line to its audio and word timings.
