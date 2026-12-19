# Working on this site

Rules for anyone, person or agent, who changes this repository. Read them before the first edit.

This is Akshaan Kumar's portfolio. It is a static site with no build step. Vercel serves whatever is on `main`, so a merge to `main` is live within a minute.

## The short version

1. Work on your own branch and open a pull request. Never push to `main` and never merge.
2. Save every file as UTF-8 and run `tools/check.sh` before every push.
3. Change only what the task needs. Shared files need a note in the pull request.
4. Look at the page on a laptop and on a phone before you ask for a review.

## Branches and pull requests

- Start each piece of work from the latest `main`: `git fetch origin main`, then `git checkout -b akshaan/<topic> origin/main`.
- One topic per pull request. A case study update and a home page change are two pull requests.
- Do not merge, force-push, or push to anyone else's branch. vedant reviews and merges.
- Do not rewrite or reformat lines you are not changing. A small diff gets reviewed and merged fast; a whole-file rewrite does not.
- In the pull request, say what changed, which pages you looked at and at which screen sizes, and what you could not test.

## Text encoding (this broke the Kookaburra page once)

- Every file is UTF-8 without a byte order mark. Never open and re-save a file through a tool that guesses the encoding (PowerShell `Get-Content`/`Set-Content` without `-Encoding utf8`, Notepad, a copy and paste through a chat window).
- Edit files in place. Do not regenerate a whole page from a pasted copy.
- If `’ “ ” · → ↗ ▶ ←` turn into `â€™`, `Â·` or `â†’`, the file was saved in the wrong encoding. Stop and restore it from git instead of patching by hand.
- `tools/check.sh` catches this. Run it before every push.

## Where things go

- Home page words live in `content.js`. Home page pictures and films are listed in `media.js`. Do not hard-code copy or media paths into `index.html`.
- Each case study is one page in `case-studies/`. Page styling belongs in `css/pages.css`; keep page-specific `<style>` and `<script>` blocks small.
- Pictures go in `media/photos/` as `.webp` (about 1600px on the long side, under 400 KB). Films go in `media/films/` as `.mp4` with a poster image. Do not paste pictures into HTML as base64.
- Shared files are `js/app.js`, `js/cue.js`, `css/site.css`, `css/pages.css`, `content.js`, `media.js` and `index.html`. They drive every screen, including the phone layout, the voice and Steve. If the task needs a change there, keep it as small as possible and call it out at the top of the pull request.
- Every page loads its CSS and JS with the same `?v=` number. If you change a shared CSS or JS file, raise that number by one in every page that has it, and in `V` inside `tools/import_wireframe.py`. Leave `voice/manifest.js?v=` alone.

## Content rules

- No picture may appear twice on the home page. Check the Macintosh list, the story photos, the books, the scrapbook and the testimonials before adding one.
- Do not add or change a testimonial, a quote, a client name, a number or a credit unless Akshaan has it approved. No revenue figures.
- Do not change the order of testimonials, the story beats or the dial without being asked.
- Embeds from other sites (Instagram, YouTube) need a fallback that still looks right when the embed is blocked.

## Check before you ask for a review

- Serve the folder (`python3 -m http.server 4400`) and open the pages you touched.
- Laptop: 1512 x 900. Phone: 390 x 664 and 360 x 640.
- Nothing scrolls sideways, nothing overlaps, no errors in the browser console, every picture and film loads.
- On phones the layout changes at 640px and under. If you touched a home page section, check its phone tab too (Overview, Work, Career, About).
- Run `tools/check.sh` and fix anything it reports.
