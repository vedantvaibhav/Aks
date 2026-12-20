#!/usr/bin/env python3
"""Search and sharing tags for every page, plus sitemap.xml.

Run from the repo root after adding or renaming a page:  python3 tools/seo.py
It rewrites only the block between the two seo markers in each page's <head> (and adds it where missing),
so it is safe to run again and again. Descriptions: the home and films pages have theirs below; every other
page uses its own opening paragraph, unless DESCRIPTIONS below gives it one.
"""
import glob, html, json, os, re, subprocess

SITE = 'https://www.imaginedbyakshaan.com'
NAME = 'Akshaan Kumar'
BRAND = 'Imagined by Akshaan'
SHARE = SITE + '/assets/share.jpg'
START, END = '<!-- seo:start (written by tools/seo.py) -->', '<!-- seo:end -->'

DESCRIPTIONS = {
    'index.html': 'Akshaan Kumar is a creative scientist working where storytelling, technology, business and human creativity meet. 8+ years across films, creative businesses and AI. Senior Creative Lead at ShopOS, Bengaluru.',
    'films.html': 'Films by Akshaan Kumar: AI films, CGI, brand films and commercials made for ShopOS, Creatiwe and their clients.',
    'case-studies/raga-identifier.html': 'An interactive case study on a Carnatic raga classifier that listens to recordings and hummed melodies.',
    'case-studies/industrial-automation.html': 'How an order moves through an automated warehouse: making a complex fulfilment system understandable to an enterprise audience.',
    'case-studies.html': 'Case studies by Akshaan Kumar: selected work from across his career, covering films, systems and the businesses behind them.',
}

PERSON = {
    '@type': 'Person', '@id': SITE + '/#akshaan',
    'name': NAME, 'givenName': 'Akshaan', 'familyName': 'Kumar', 'alternateName': ['Akshaan', BRAND],
    'url': SITE + '/', 'image': SITE + '/assets/akshaan.webp',
    'description': 'Creative scientist: artist, engineer, entrepreneur and creative technologist.',
    'jobTitle': 'Senior Creative Lead',
    'worksFor': {'@type': 'Organization', 'name': 'ShopOS', 'url': 'https://www.shopos.ai/'},
    'alumniOf': [{'@type': 'CollegeOrUniversity', 'name': 'Indian Institute of Management Ahmedabad'},
                 {'@type': 'CollegeOrUniversity', 'name': 'Thapar Institute of Engineering and Technology'}],
    'address': {'@type': 'PostalAddress', 'addressLocality': 'Bengaluru', 'addressCountry': 'IN'},
    'knowsAbout': ['Creative technology', 'AI filmmaking', 'Brand films', 'CGI', 'Creative direction', 'Generative AI'],
    'sameAs': ['https://www.linkedin.com/in/akshaancreatiwe/'],
}


def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


def clip(s, n=200):
    if len(s) <= n:
        return s
    cut = s[:n]
    stop = max(cut.rfind('. '), cut.rfind('? '))
    return cut[:stop + 1] if stop > 80 else cut[:cut.rfind(' ')].rstrip(',;:') + '…'


def describe(path, page):
    if path in DESCRIPTIONS:
        return DESCRIPTIONS[path]
    body = page.split('<main', 1)[-1]
    for p in re.findall(r'<p[^>]*>(.*?)</p>', body, re.S):
        t = text(p)
        if len(t) > 60:
            return clip(t)
    return ''


def lastmod(path):
    try:
        return subprocess.run(['git', 'log', '-1', '--format=%cs', '--', path], capture_output=True, text=True).stdout.strip()
    except OSError:
        return ''


def block(path, page):
    url = SITE + '/' + ('' if path == 'index.html' else path)
    title = text(re.search(r'<title>(.*?)</title>', page, re.S).group(1))
    desc = describe(path, page)
    e = lambda s: html.escape(s, quote=True)
    if path == '404.html':
        return '\n'.join([START, '<meta name="robots" content="noindex">', END]), None
    home = path == 'index.html'
    graph = [{'@type': 'WebSite', '@id': SITE + '/#site', 'url': SITE + '/', 'name': BRAND, 'alternateName': NAME,
              'publisher': {'@id': PERSON['@id']}}]
    if home:
        graph += [PERSON, {'@type': 'ProfilePage', '@id': url, 'url': url, 'name': title, 'isPartOf': {'@id': SITE + '/#site'},
                           'mainEntity': {'@id': PERSON['@id']}}]
    else:
        graph += [{'@type': 'Person', '@id': PERSON['@id'], 'name': NAME, 'url': SITE + '/'},
                  {'@type': 'WebPage', '@id': url, 'url': url, 'name': title, 'description': desc,
                   'isPartOf': {'@id': SITE + '/#site'}, 'author': {'@id': PERSON['@id']}, 'about': {'@id': PERSON['@id']}}]
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    lines = [START,
             f'<meta name="description" content="{e(desc)}">',
             f'<meta name="author" content="{NAME}">',
             f'<link rel="canonical" href="{url}">',
             f'<meta property="og:type" content="{"profile" if home else "article"}">',
             f'<meta property="og:site_name" content="{BRAND}">',
             f'<meta property="og:title" content="{e(title)}">',
             f'<meta property="og:description" content="{e(desc)}">',
             f'<meta property="og:url" content="{url}">',
             f'<meta property="og:image" content="{SHARE}">',
             '<meta property="og:image:width" content="1200">',
             '<meta property="og:image:height" content="630">',
             f'<meta property="og:image:alt" content="{NAME}: weaving humanity into technology">',
             '<meta name="twitter:card" content="summary_large_image">',
             f'<script type="application/ld+json">{ld}</script>',
             END]
    return '\n'.join(lines), url


def main():
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    pages = sorted(glob.glob('*.html') + glob.glob('case-studies/*.html') + glob.glob('lab/*.html'))
    urls = []
    for path in pages:
        page = open(path, encoding='utf-8').read()
        new, url = block(path, page)
        if START in page:
            out = re.sub(re.escape(START) + r'.*?' + re.escape(END), lambda m: new, page, flags=re.S)
        else:
            out = re.sub(r'\n<meta name="description" content="[^"]*">', '', page)
            out = re.sub(r'(<title>.*?</title>)', lambda m: m.group(1) + '\n' + new, out, count=1, flags=re.S)
        if out != page:
            open(path, 'w', encoding='utf-8', newline='').write(out)
            print('tagged', path)
        if url:
            urls.append((url, lastmod(path)))
    order = lambda u: (u[0].count('/'), u[0])
    rows = ''.join(f'  <url><loc>{u}</loc>' + (f'<lastmod>{d}</lastmod>' if d else '') + '</url>\n' for u, d in sorted(urls, key=order))
    open('sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + '</urlset>\n')
    print('sitemap.xml:', len(urls), 'pages')


if __name__ == '__main__':
    main()
