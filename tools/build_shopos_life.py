#!/usr/bin/env python3
"""Builds the "Life at ShopOS" film that plays in the ShopOS section of the home page.

A 22-second silent slideshow, drawn frame by frame from the pictures in tools/shopos-life/src:

  0-1 s    the ShopOS mark
  1-4 s    marks of brands ShopOS works with, three at a time
  4-7 s    the team in ShopOS tees, with the founders and Binny Bansal, captioned
  7-18 s   Akshaan and the team
  18-22 s  the whole team, then the small title "Life at ShopOS"

To change a picture, replace its file in tools/shopos-life/src and run this again. For a closer founders' shot, save a
cleared photo as tools/shopos-life/src/founders.jpg (or .png, .webp): it takes the 4 s slot with its own caption.

Usage:  python3 tools/build_shopos_life.py [--master out.mp4]      (needs Pillow, and ffmpeg on the PATH)

Writes media/films/shopos-life.mp4 (720p), media/previews/shopos-life.mp4 (6 s, 360p) and
media/posters/shopos-life.webp (a team frame). --master also writes a 1080p master to the given path.
"""
import argparse, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'shopos-life', 'src')
KEY = 'shopos-life'
W, H, FPS, SECONDS = 1920, 1080, 30, 22
PAPER, INK, MUTED, WELL, LINE = (247, 246, 242), (22, 22, 21), (112, 111, 106), (235, 233, 227), (214, 211, 203)
POSTER_AT = 8.2          # a team frame, so the people read before the film plays

FONT_DIRS = ['/usr/share/fonts/opentype/inter', '/usr/share/fonts/truetype/inter', '/Library/Fonts',
             os.path.expanduser('~/Library/Fonts'), 'C:/Windows/Fonts']


def font(weight, size):
    for d in FONT_DIRS:
        for name in ('Inter-%s.otf' % weight, 'Inter-%s.ttf' % weight):
            p = os.path.join(d, name)
            if os.path.exists(p):
                return ImageFont.truetype(p, size)
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/System/Library/Fonts/Helvetica.ttc', 'arial.ttf'):
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default()


def src(name):
    return Image.open(os.path.join(SRC, name)).convert('RGBA')


def find(stem):
    for ext in ('.jpg', '.jpeg', '.png', '.webp'):
        p = os.path.join(SRC, stem + ext)
        if os.path.exists(p):
            return p
    return None


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def paper():
    return Image.new('RGB', (W, H), PAPER)


def fit(im, w, h):
    """The picture scaled to fit inside w x h."""
    s = min(w / im.width, h / im.height)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)


def trim(im):
    box = im.getbbox()
    return im.crop(box) if box else im


def rounded(im, r):
    """The picture with its corners rounded (its own see-through corners are kept)."""
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    out = im.convert('RGBA')
    if im.mode == 'RGBA':
        from PIL import ImageChops
        mask = ImageChops.multiply(mask, im.getchannel('A'))
    out.putalpha(mask)
    return out


def fade(frame, k):
    """The frame at strength k over the paper (0 is paper, 1 is the frame)."""
    return frame if k >= 1 else Image.blend(paper(), frame, max(0.0, k))


def put(frame, im, cx, cy, k=1.0):
    """Places a see-through picture with its centre at cx, cy, at strength k."""
    if k <= 0:
        return
    if k < 1:
        im = im.copy()
        im.putalpha(im.getchannel('A').point(lambda a: int(a * k)))
    frame.paste(im, (round(cx - im.width / 2), round(cy - im.height / 2)), im)


# ---- the shots -------------------------------------------------------------------------------------------------

class Mark:
    """0-1 s: the ShopOS mark on a clean frame."""
    def __init__(self):
        self.im = trim(src('shopos-wordmark.png'))

    def frame(self, t, dur):
        f = paper()
        s = 0.94 + 0.06 * ease(t / 0.5)
        im = fit(self.im, 760 * s, 400)
        put(f, im, W / 2, H / 2, ease(t / 0.3))
        return f


class Logos:
    """1-4 s: the brands' marks, three at a time, a beat each."""
    def __init__(self, names):
        self.rows = [[trim(src(n)) for n in names[i:i + 3]] for i in range(0, len(names), 3)]

    def frame(self, t, dur):
        beat = dur / len(self.rows)
        i = min(len(self.rows) - 1, int(t / beat))
        lt = t - i * beat
        f = paper()
        k = ease(lt / 0.16) * (1 - ease((lt - (beat - 0.1)) / 0.1))
        for j, im in enumerate(self.rows[i]):
            im = fit(im, 380, 150)
            put(f, im, W / 2 + (j - 1) * 560, H / 2 + 14 * (1 - ease(lt / 0.3)), k)
        return f


class Founders:
    """4-7 s: Sai Krishna V K and Ajay P V with Binny Bansal. A cleared photo fills the shot; without one, the
    frames stay empty and the names stand under them."""
    PEOPLE = [('Sai Krishna V K', 'Co-founder, ShopOS'), ('Binny Bansal', 'Investor · Flipkart co-founder'), ('Ajay P V', 'Co-founder, ShopOS')]

    def __init__(self):
        p = find('founders')          # a closer photo of the three, if one is ever added
        team = find('team-tees')      # the whole team in ShopOS tees; the founders and Binny Bansal are in it
        self.photo = Full(os.path.basename(p), (0.5, 0.4)) if p else Full(os.path.basename(team), (0.5, 0.5)) if team else None
        self.caption = ('Sai Krishna V K and Ajay P V, ShopOS co-founders, with Binny Bansal' if p else
                        'The ShopOS team with co-founders Sai Krishna V K and Ajay P V, and Binny Bansal')
        self.f1, self.f2 = font('SemiBold', 40), font('Regular', 27)

    def frame(self, t, dur):
        if self.photo:
            f = self.photo.frame(t, dur)
            d = ImageDraw.Draw(f, 'RGBA')
            d.rectangle([0, H - 150, W, H], fill=(0, 0, 0, 140))
            d.text((W / 2, H - 76), self.caption, font=self.f2, fill=(255, 255, 255), anchor='mm')
            return f
        f = paper()
        d = ImageDraw.Draw(f)
        fw, fh, gap = 400, 500, 90
        x0 = (W - (3 * fw + 2 * gap)) / 2
        for i, (name, role) in enumerate(self.PEOPLE):
            x = x0 + i * (fw + gap)
            y = 150 + 18 * (1 - ease((t - i * 0.12) / 0.45))
            d.rounded_rectangle([x, y, x + fw, y + fh], 28, fill=WELL, outline=LINE, width=2)
            d.text((x + fw / 2, y + fh + 62), name, font=self.f1, fill=INK, anchor='mm')
            d.text((x + fw / 2, y + fh + 112), role, font=self.f2, fill=MUTED, anchor='mm')
        return fade(f, ease(t / 0.3))


class Full:
    """A photograph that fills the frame and drifts in slowly. `focus` is the part to keep (0-1 across, 0-1 down)."""
    def __init__(self, name, focus=(0.5, 0.5), zoom=0.06):
        im = src(name).convert('RGB')
        s = max(W / im.width, H / im.height) * (1 + zoom)
        self.im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        self.focus, self.zoom = focus, zoom

    def frame(self, t, dur):
        z = (1 + self.zoom * (t / dur)) / (1 + self.zoom)          # from the wide view in to the close one
        cw, ch = min(W / z, self.im.width), min(H / z, self.im.height)
        x = max(0, (self.im.width - cw) * self.focus[0])
        y = max(0, (self.im.height - ch) * self.focus[1])
        return self.im.resize((W, H), Image.BICUBIC, box=(x, y, x + cw, y + ch))


class Prints:
    """One or two photographs as prints on the paper, growing a little as they are looked at."""
    def __init__(self, names, size=820, radius=44, cy=H / 2):
        self.ims = [rounded(fit(src(n), size * 1.04, size * 1.04), radius) for n in names]
        self.size, self.cy = size, cy

    def frame(self, t, dur, f=None):
        f = f or paper()
        n = len(self.ims)
        gap = 70
        for i, im in enumerate(self.ims):
            s = (1 + 0.04 * (t / dur)) / 1.04
            im = im.resize((round(im.width * s), round(im.height * s)), Image.BICUBIC)
            cx = W / 2 + (i - (n - 1) / 2) * (self.size + gap)
            put(f, im, cx, self.cy)
        return f


class Close:
    """18-22 s: the whole team, then the small title."""
    def __init__(self, name):
        self.print = Prints([name], size=840, cy=470)
        self.mark = fit(trim(src('shopos-mark.png')), 44, 44)
        self.font = font('Medium', 40)

    def frame(self, t, dur):
        f = self.print.frame(t, dur)
        k = ease((t - 1.4) / 0.5)
        if k > 0:
            title = 'Life at ShopOS'
            tw = self.font.getlength(title)
            x = (W - (44 + 16 + tw)) / 2
            y = 985 + 10 * (1 - k)
            layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            put(layer, self.mark, x + 22, y)
            ImageDraw.Draw(layer).text((x + 60, y), title, font=self.font, fill=INK, anchor='lm')
            layer.putalpha(layer.getchannel('A').point(lambda a: int(a * k)))
            f.paste(layer, (0, 0), layer)
        return fade(f, 1 - ease((t - (dur - 0.35)) / 0.35))          # out to paper, so the loop comes round cleanly


def timeline():
    logos = ['logo-van-heusen.png', 'logo-shein.png', 'logo-amazon-basics.png',
             'logo-cred.png', 'logo-nothing-phone.png', 'logo-mothercare.png',
             'logo-story-tv.png', 'logo-narayana-health.png', 'logo-agilitas.png']
    # (starts at, shot, dissolves in from the shot before)
    return [
        (0.0, Mark(), False),
        (1.0, Logos(logos), False),
        (4.0, Founders(), False),
        (6.6, Full('team-office.webp', (0.5, 0.45)), True),
        (9.0, Prints(['team-lunch.png', 'team-selfie.png']), True),
        (11.4, Full('team-lanyards.jpg', (0.5, 0.75)), True),
        (13.6, Full('team-on-set.webp', (0.5, 0.3)), True),
        (15.8, Prints(['team-signs.png'], size=900), True),
        (18.0, Close('team-all.png'), True),
    ]


def render(shots, t):
    i = max(k for k, s in enumerate(shots) if s[0] <= t)
    start, shot, dissolve = shots[i]
    end = shots[i + 1][0] if i + 1 < len(shots) else SECONDS
    f = shot.frame(t - start, end - start)
    X = 0.3
    if dissolve and t - start < X and i > 0:
        pstart, pshot, _ = shots[i - 1]
        prev = pshot.frame(start - pstart - 1 / FPS, start - pstart)
        f = Image.blend(prev, f, ease((t - start) / X))
    return f


def encode(args, frames=None):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y'] + args, stdin=subprocess.PIPE if frames else None)
    if frames:
        for f in frames:
            p.stdin.write(f.tobytes())
        p.stdin.close()
    if p.wait():
        sys.exit('ffmpeg failed')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--master', help='also write the 1080p master here')
    ap.add_argument('--stills', help='write a few frames to this folder and stop (a quick look before encoding)')
    a = ap.parse_args()
    shots = timeline()
    if a.stills:
        os.makedirs(a.stills, exist_ok=True)
        for t in (0.6, 1.5, 2.5, 3.5, 5.5, 6.75, 8.2, 10.2, 12.5, 14.7, 16.9, 18.8, 20.6, 21.9):
            render(shots, t).save(os.path.join(a.stills, '%05.2f.jpg' % t), quality=85)
        return
    master = a.master or os.path.join(ROOT, 'media', 'films', KEY + '.master.tmp.mp4')
    raw = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-']
    h264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an']
    encode(raw + h264 + ['-preset', 'slow', '-crf', '16', master], (render(shots, n / FPS) for n in range(SECONDS * FPS)))
    out = lambda folder, ext: os.path.join(ROOT, 'media', folder, KEY + ext)
    encode(['-i', master, '-vf', 'scale=1280:720:flags=lanczos'] + h264 + ['-preset', 'slow', '-crf', '23', out('films', '.mp4')])
    # the reel-style preview: six seconds with the team
    encode(['-ss', '7', '-t', '6', '-i', master, '-vf', 'scale=640:360:flags=lanczos'] + h264 + ['-preset', 'slow', '-crf', '27', out('previews', '.mp4')])
    render(shots, POSTER_AT).resize((1280, 720), Image.LANCZOS).save(out('posters', '.webp'), quality=82, method=6)
    if not a.master:
        os.remove(master)
    print('wrote', out('films', '.mp4'), out('previews', '.mp4'), out('posters', '.webp'))


if __name__ == '__main__':
    main()
