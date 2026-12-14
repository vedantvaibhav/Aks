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
- `content.js`: the home page copy, including the only lines Cue says. What still needs confirming (facts, permissions, figures) is kept in the private register, outside this public repo.
- `media.js`: links to film, image and showreel media.
- `media/`: the films and photographs from the Drive folders, compressed for the web and served by Vercel with the site. Each film has a key (for example `sp-shein-1`) and three files: `posters/KEY.webp` (loads with the page), `previews/KEY.mp4` (six silent seconds that play while a film card is on screen) and `films/KEY.mp4` (720p: plays on click in the player, and silently in place in the home page dial and ShopOS slideshow). Photos are `photos/KEY.webp` and `photos/KEY-sm.webp`. `media.js` → `LIB` lists each film's length and size, and `V` is the folder they load from, so moving them to a CDN later is one line. A private register (a Google Doc in Drive, not in this repo) maps every key to its Drive file and to where it is used.
- To show a film on a case page: `<div data-vid="KEY" data-title="Title" data-tag="Note"></div>`; a still: `<div data-still="KEY"></div>`; a photo: `<div data-pic="KEY" data-alt="..."></div>`. On the films page, add `{ vid: "KEY", title: "..." }` to a section in `content.js` → `films`.
- `js/cue.js`: Cue, the narrator. The body, face and outfits are ray-traced in one WebGL shader, so they turn together in 3D. Also seat following, sound and voice.
- The top of the home page (in `js/app.js` and `css/site.css`): the first screen is his picture and name with Cue across from him, and the line, roles, tenure and two actions at the foot (`content.js` → `heroHead`). After the first scroll comes the journey (`content.js` → `hero.story`): the words in the middle, following the scroll on into the next section, with his photographs (`media.js` → `shots`) and the figures (each paragraph's `record`) landing round them. On narrower screens it is the words with the current figures under them.
- Cue says each line once in a sitting (`sessionStorage`): not again on the way back up, after a reload, or on returning from another page. The voice question is asked once in a sitting too.
- The ShopOS work (in `js/app.js` and `css/site.css`): a slideshow. The picture on show is large, the one before it peeks in smaller at the left, and a new one comes in every few seconds. Under it: the name and one line, the case study link on the right, then a rolling count and dots.
- The second half of the home page: every section opens with its title on the left and Cue on the right. Cases (in `js/app.js`) is a numbered series with empty frames until its pictures arrive; contact is the footer. Five sections each live in their own pair of files, `js/sec/<name>.js` and `css/sec/<name>.css`, and draw themselves into a slot in `index.html` (`data-sec="<name>"`):
  - `reel`: a View-Master style film reel, large, coming in from the right edge of the screen; it turns as the page scrolls and by itself, and the film in the viewer plays in its window.
  - `career`: six jobs in a sideways run, one per swipe, with hand-drawn marks and a framed picture each.
  - `education`: three books that open on their spine.
  - `lab`: the lab's two planned projects to read, beside one big file folder that runs off the screen's edge with a few labelled stickers; a clipped note for the open problems.
  - `about`: a scrapbook page of photographs, then name cards for the people who shaped his thinking.
  Each file registers `AKS.sections.<name> = function (root, api) {…}`; `js/app.js` calls it with the slot and a few helpers (the copy, the media, the tick-and-settle `landed`, one-swipe-one-step `stepThrough`, the film player). To change a section, edit its two files only.
- Highlights in the opening paragraphs (`content.js` → `hero.story`): `*stars*` round a phrase draw a pen loop (or an underline if the phrase is long); `~tildes~` always underline.
- `assets/stickers/`: the sticker art on the lab folders and the scrapbook (generated for this site).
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
