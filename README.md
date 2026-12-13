# Imagined by Akshaan

Portfolio site for Akshaan Kumar, a creative scientist. It is a static site with no build step.

## Run it locally

```bash
python3 tools/preview.py
```

Run it once and leave it open (on a Mac you can double-click `Preview.command` instead). It opens the site, pulls new commits from GitHub every few seconds, and reloads the page by itself whenever a file changes. Nothing is cached. Add `?nointro` to skip Cue's hello.

## What's where

- `index.html`: the home page. It is the original site's design (ring, reel wall, dial, brand train, chapter carousel, showreel, cards, closing), with its sections put in the order of Akshaan's unified wireframe (V21) and filled with the wireframe's copy: hello, introduction, ShopOS, brands, films, cases, career and education, lab, about, contact.
- `case-studies.html`, `case-studies/*.html`, `lab.html`, `lab/*.html`, `404.html`: generated from the wireframe by `tools/import_wireframe.py`. The words are the wireframe's; the look is the home page's (small type, greys, soft wells).
- `films.html`: the films page.
- `content.js`: the home page copy, including the only lines Cue says. Read its `notes` before publishing: they list every fact, credit and asset that still needs confirming.
- `media.js`: links to film, image and showreel media.
- `js/cue.js`: Cue, the narrator. The body, face and outfits are ray-traced in one WebGL shader, so they turn together in 3D. Also seat following, sound and voice.
- The ShopOS work (in `js/app.js` and `css/site.css`): cards filed up and back like folders in a drawer; the stack holds still while the page scrolls and files the cards forward one at a time, and the card pointed at comes out to face you (after the "case stack scroll" reference; our own build, no libraries).
- The second half of the home page (in `js/app.js` and the last block of `css/site.css`): every section opens with its title on the left and Cue on the right. Work: a grid of brand logos that keeps swapping (after mysa.io) beside a paper reel whose windows are the films (after shopos.ai/about-us). Cases: a numbered series of the six not already in the ShopOS spiral. Career: a list of jobs, the one being read, and its photo. Education: three records on a shelf. Lab: four cards. About: photographs pinned up. Contact is the footer.
- `assets/brands/`: official brand logos (Wikimedia Commons, the Katalog site). A brand without a file shows its name in type; add the file and a line in `media.js` → `logos`.
- `js/app.js`: page behaviour (Cue's hello, the scroll-read first screen, navigation, each section, films page, player).
- `css/site.css`: the original styles, plus a block at the end for what the new order needs (Cue's hello, the first screen, voice list, phone fixes). `css/pages.css`: case studies, Lab and 404.
- `voice/`: Cue's recorded lines, one folder per voice. `lines.json` is the source; `manifest.js` is generated from it.
- `assets/Akshaan_CV.pdf`: the CV the "Download CV" links serve.

## Re-importing the wireframe

```bash
python3 tools/import_wireframe.py path/to/Akshaan_Unified_Website_Wireframe.html
```

This rewrites the case study, Lab and 404 pages. The home page is not generated: update `content.js` by hand.

## Cue's voice and look (still being chosen)

The sound pill in the navigation opens a short list: four candidate voices and eight looks (orb or ghost, in several fills).
The voice is off until a visitor picks one; captions always show. A look can also be set from the address bar, for example `?cue=aurora` or `?cue=ghost`.

Once a voice is chosen, delete the other voices and their takes from `voice/lines.json`, then run:

```bash
python3 tools/build_voice.py
```

Once a look is chosen, keep only that entry in `LOOKSETS` in `js/cue.js`. With one voice and one look left, the list goes back to a plain on/off button.

A line with no recording still shows its caption, word by word, without audio.
