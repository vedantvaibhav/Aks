# Imagined by Akshaan

Portfolio site for Akshaan Kumar, a creative scientist. It is a static site with no build step.

## Run it locally

```bash
python3 -m http.server 4321
```

Then open http://localhost:4321. Add `?nointro` to skip the loading word.

## What's where

- `index.html`: the home page. One vertical scroll in nine chapters: hello and introduction, ShopOS, brands, films, case studies, career and education, lab, outside the brief, contact.
- `films.html`: the films page.
- `content.js`: all the copy, including Cue's lines and outfits. Read its `notes` before publishing: they list every fact, credit and asset that still needs confirming.
- `media.js`: links to film, image and showreel media.
- `js/cue.js`: Cue, the chrome orb. The sphere, its face and its outfits are ray-traced in one WebGL shader, so they turn together in 3D. Also seat following, sound and voice.
- `js/app.js`: page behaviour (loading word, navigation, each chapter, films page, player).
- `css/site.css`: styles. Palette: warm ivory `#F4F2ED`, ink `#181818`, grey `#C7C8C5`, indigo `#4B47E5`.
- `voice/`: Cue's recorded lines. `lines.json` lists each line (caption, what the recording says, the audio file); `manifest.js` is generated from it.
- `tools/build_voice.py`: rebuilds `voice/manifest.js` and the mp3 files from `voice/lines.json`.

## Cue's voice

The voice is off until a visitor turns it on in the navigation; captions always show. To add or replace a recording, put its
file path or URL in that line's `source` in `voice/lines.json` and run:

```bash
python3 tools/build_voice.py
```

A line with no `source` still shows its caption, word by word, without audio.

## Still to come

Assets the page is waiting for are marked on the page itself ("Photo to come", "Full case study soon") and listed in `content.js` notes:
the CV PDF (`person.cv`), a portrait, official logos, career poster artwork, personal and mentor photos, and the case study, lab and about pages.
