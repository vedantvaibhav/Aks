#!/usr/bin/env python3
"""Build Cue's voice files and voice/manifest.js from voice/lines.json.

Each entry in voice/lines.json is one line Cue says:
  caption  the words shown on the page (must match the text in content.js exactly)
  spoken   what the recording actually says: the caption plus any "um", "uh" or pause, and delivery tags in [brackets]
  source   the recording to use: a local path or an https URL (mp3 or wav). Leave it empty for a line not recorded yet.

For every line with a source this writes voice/<hash>.mp3 and an entry in voice/manifest.js holding the clip's
length and the moment each caption word is spoken, so the caption can appear word by word in time with the voice.
Word times are estimated from where the speech is (silence is skipped) and how long each word is; no speech model needed.

Usage:  python3 tools/build_voice.py          (needs ffmpeg on the PATH)
"""
import array, hashlib, json, math, os, re, subprocess, sys, tempfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.path.join(ROOT, 'voice')
RATE, FRAME = 16000, 160            # 10 ms frames
FILLERS = {'um', 'uh', 'hmm', 'ah', 'so', 'well'}


def norm(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())


def syllables(w):
    n = norm(w)
    if not n:
        return 0
    if n.isupper() or (len(n) <= 3 and not re.search(r'[aeiouy]', n)):
        return len(n)                                   # spelled out: AR, VR, IIM
    return max(1, len(re.findall(r'[aeiouy]+', n))) + (.6 if n in FILLERS else 0)


def fetch(src, tmp):
    if re.match(r'https?://', src):
        path = os.path.join(tmp, hashlib.sha1(src.encode()).hexdigest() + os.path.splitext(src)[1])
        urllib.request.urlretrieve(src, path)
        return path
    return src if os.path.isabs(src) else os.path.join(ROOT, src)


def envelope(path):
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(RATE), '-'],
                         check=True, capture_output=True).stdout
    a = array.array('h'); a.frombytes(pcm[:len(pcm) // 2 * 2])
    env = [math.sqrt(sum(x * x for x in a[i:i + FRAME]) / FRAME) for i in range(0, len(a) - FRAME, FRAME)]
    return env, len(a) / RATE


def voiced(env):
    top = sorted(env)[int(len(env) * .95)] if env else 0
    on = [e > top * .07 for e in env]
    # bridge gaps shorter than 120 ms, so a word is not split by a soft consonant
    i = 0
    while i < len(on):
        if not on[i]:
            j = i
            while j < len(on) and not on[j]:
                j += 1
            if 0 < i and j < len(on) and j - i < 12:
                for k in range(i, j):
                    on[k] = True
            i = j
        else:
            i += 1
    return on


def timings(caption, spoken, path):
    env, dur = envelope(path)
    on = voiced(env)
    frames = [i for i, v in enumerate(on) if v] or list(range(len(env)))
    words = [w for w in re.sub(r'\[[^\]]*\]', ' ', spoken).split() if norm(w)]
    weights = [syllables(w) for w in words]
    total = sum(weights) or 1
    starts, acc = [], 0
    for wt in weights:
        starts.append(frames[min(len(frames) - 1, int(acc / total * len(frames)))] * FRAME / RATE)
        acc += wt
    # each caption word takes the time of the same word in the recording; extra spoken words (um, uh) are skipped
    out, k = [], 0
    for cw in caption.split():
        j = k
        while j < len(words) and norm(words[j]) != norm(cw):
            j += 1
        if j < len(words):
            out.append(starts[j]); k = j + 1
        else:
            out.append(out[-1] + .18 if out else 0)
    return [int(round(t * 1000)) for t in out], int(round(dur * 1000))


def main():
    lines = json.load(open(os.path.join(VOICE, 'lines.json')))
    manifest, keep = {}, {'manifest.js', 'lines.json'}
    with tempfile.TemporaryDirectory() as tmp:
        for ln in lines:
            cap = ' '.join(ln['caption'].split())
            if not ln.get('source'):
                print('  (no recording yet)', cap[:60]); continue
            name = hashlib.sha1(cap.encode()).hexdigest()[:12] + '.mp3'
            src = fetch(ln['source'], tmp)
            out = os.path.join(VOICE, name)
            if os.path.abspath(src) != os.path.abspath(out):
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', '-b:a', '96k', out + '.tmp.mp3'], check=True)
                os.replace(out + '.tmp.mp3', out)
            words, ms = timings(cap, ln.get('spoken') or cap, out)
            manifest[cap] = {'src': 'voice/' + name, 'ms': ms, 'words': words}
            keep.add(name)
            print('  ok', name, ms, 'ms', cap[:50])
    for f in os.listdir(VOICE):                         # recordings no line uses any more
        if f.endswith('.mp3') and f not in keep:
            os.remove(os.path.join(VOICE, f)); print('  removed', f)
    with open(os.path.join(VOICE, 'manifest.js'), 'w') as fh:
        fh.write("/* Cue's recorded lines: caption -> audio file, length and the start time of each caption word (ms). Generated by tools/build_voice.py from voice/lines.json */\n")
        fh.write('window.VOICE = ' + json.dumps(manifest, indent=1, ensure_ascii=False) + ';\n')
    print(len(manifest), 'of', len(lines), 'lines recorded')


if __name__ == '__main__':
    sys.exit(main())
