#!/usr/bin/env python3
"""Rebuild the site's sub-pages from Akshaan's unified wireframe file.

The wireframe is one HTML file holding every page as a string (home, case studies, lab, 404). This takes each sub-page's
content exactly as written, drops the wireframe's own grey styling, and wraps it in this site's shell: the same
glass navigation, small type, greys and Cue seats as the home page (css/site.css + css/pages.css, js/app.js).

Usage:  python3 tools/import_wireframe.py path/to/Akshaan_Unified_Website_Wireframe.html

Writes case-studies.html, case-studies/<name>.html, lab.html, lab/<name>.html and 404.html. The home page is not
generated: its copy lives in content.js.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = '1215d'
LOOKS = ['wink', 'smug', 'happy', 'skeptic', 'starry', 'surprised', 'shy', 'normal']
SVG_ON = '<svg class="snd-on" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 4a5.5 5.5 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>'
SVG_OFF = '<svg class="snd-off" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="m10.5 6 4 4m0-4-4 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>'


def nav(r):
    return f'''<nav class="nav" aria-label="Site">
  <a class="nav-btn" href="{r}index.html" aria-label="Home"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 7.5 8 3l5.5 4.5V13a.5.5 0 0 1-.5.5H10V10H6v3.5H3a.5.5 0 0 1-.5-.5z"/></svg></a>
  <button class="nav-btn" data-sound-toggle aria-pressed="false" aria-label="Cue's voice and look">{SVG_ON}{SVG_OFF}</button>
  <button class="nav-btn wide" data-menu aria-expanded="false" aria-label="Menu"><svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 6h10M3 10h10"/></svg></button>
  <div class="voice-pop" data-voice-pop hidden></div>
</nav>
<div class="menu" data-menu-sheet></div>'''


def head(r, title, icon):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>
  (function () {{ var d = document.documentElement; d.classList.add('js', 'no-splash'); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) d.classList.add('motion'); }})();
</script>
{icon}
<title>{title}</title>
<meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="{r}css/site.css?v=1218-final{V}">
<link rel="stylesheet" href="{r}css/pages.css?v={V}">
</head>'''


def tail(r):
    return f'''<footer class="foot wrap">
  <span>&copy; 2026 Akshaan Kumar &middot; <a href="{r}index.html">Home</a> &middot; <a href="{r}case-studies.html">Case studies</a></span>
  <span class="npx">AK. / Imagined by Akshaan</span>
</footer>

<script src="{r}content.js?v=1218-final{V}"></script>
<script src="{r}media.js?v=1218-final{V}"></script>
<script src="{r}voice/manifest.js?v={V}"></script>
<script src="{r}js/cue.js?v=1218-final{V}"></script>
<script src="{r}js/app.js?v=1218-final{V}"></script>
</body>
</html>
'''


def route(target, here, r):
    """'#/case-studies/x~anchor' -> a real link from the page `here`."""
    page, _, anchor = target.lstrip('#/').partition('~')
    page = page or 'home'
    if page == here:
        return '#' + (anchor or 'top')
    if page == 'home':
        return r + 'index.html' + ('#' + anchor if anchor and anchor != 'home' else '')
    return r + page + '.html' + ('#' + anchor if anchor else '')


def convert(key, html, icon):
    r = '../' * key.count('/')
    title = re.search(r'<title>(.*?)</title>', html, re.S).group(1).strip()
    m = re.search(r'<main[^>]*>(.*)</main>', html, re.S)
    body = m.group(1)
    n = [0]

    def seat(mm):
        n[0] += 1
        return f'<div class="seat" data-look="{LOOKS[n[0] % len(LOOKS)]}"><div class="seat-slot"></div><p class="seat-say">{mm.group(1).strip()}</p></div>'
    body = re.sub(r'<div class="bot"[^>]*>\s*<span[^>]*class="face"[^>]*>.*?</span>\s*<div>\s*<small>BRAIN / NARRATOR</small>\s*<br\s*/?>(.*?)</div>\s*</div>', seat, body, flags=re.S)
    body = re.sub(r'\sdata-route="([^"]+)"\s+href="[^"]*"', lambda mm: f' href="{route(mm.group(1), key, r)}"', body)
    body = re.sub(r'\sdata-cv="1"\s+download=""\s+href="#cv"', ' data-cv href="#"', body)
    body = body.replace('<span>＋</span>', '<span aria-hidden="true">+</span>')
    body = re.sub(r'<(section|div class="cs-|div class="tech-|h1|h2|h3|p|table|details|article|ul)\b', r'\n<\1', body)
    return f'''{head(r, title, icon)}
<body data-page="sub" data-root="{r}">

{nav(r)}

<main class="doc wrap" id="top">
{body.strip()}
</main>

{tail(r)}'''


def main():
    src = open(sys.argv[1], encoding='utf-8').read()
    i = src.index('const pages=') + len('const pages=')
    pages, _ = json.JSONDecoder().raw_decode(src[i:])
    icon = re.search(r'<link rel="icon"[^>]*>', open(os.path.join(ROOT, 'index.html')).read()).group(0)
    for key, html in pages.items():
        if key in ('home', '404'):
            continue
        out = os.path.join(ROOT, key + '.html')
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8').write(convert(key, html, icon).replace(' — ', ': '))   # the site uses no em dashes
        print('wrote', key + '.html')
    # 404: the wireframe's three lines, in this site's shell
    lines = re.findall(r'<p>(.*?)</p>', pages['404'])
    open(os.path.join(ROOT, '404.html'), 'w', encoding='utf-8').write(f'''{head('/', 'Page not found | Imagined by Akshaan', icon)}
<body data-page="sub" data-root="/">

{nav('/')}

<main class="doc wrap lost" id="top">
<section class="cs-hero">
<h1>404.</h1>
<div class="seat" data-look="dizzy"><div class="seat-slot"></div><p class="seat-say">{lines[-1]}</p></div>
<a class="pill" href="/index.html">Back to the homepage ↗</a>
</section>
</main>

{tail('/')}''')
    print('wrote 404.html')


if __name__ == '__main__':
    main()
