#!/usr/bin/env python3
"""Build voice/manifest.js from voice/lines.json: which recording goes with which caption, and when each word is said.

voice/lines.json holds
  voices  every voice recorded so far: id, label and a note on how each was made
  offer   the ids of the voices the site uses (the first is the default). With one voice there is no chooser.
          Voices left out stay on file, with their recordings, and are not loaded by the site.
  looks   optional: {look id: voice id}. While Cue wears that look it speaks in that voice and no other; a line the
          voice has no take for shows as text. Such a voice is built and loaded but is not in the chooser.
  lines   one entry per line Cue says:
            caption  the words shown on the page (must match the text in content.js exactly)
            spoken   what the recording says: the caption plus any "um", "uh" or pause
            spokenBy {voice id: what that voice's recording says}, where it differs from `spoken`
            takes    {voice id: path or https URL of that voice's recording}. A voice with no take for a line
                     shows the caption without sound.

For every take this makes sure the mp3 is at voice/<voice id>/<hash>.mp3 and writes an entry in voice/manifest.js with
the clip's length and the moment each caption word is spoken, so the caption appears word by word in time with the voice.
Word times are estimated from where the speech is (silence is skipped) and how long each word is; no speech model needed.

Once a voice is chosen: delete the other voices from "voices" and their takes, and run this again.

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
    data = json.load(open(os.path.join(VOICE, 'lines.json')))
    every = [v['id'] for v in data['voices']]
    ids = [i for i in (data.get('offer') or every) if i in every]
    label = {v['id']: v['label'] for v in data['voices']}
    looks = {k: v for k, v in (data.get('looks') or {}).items() if v in every}
    built = ids + [v for v in dict.fromkeys(looks.values()) if v not in ids]
    manifest = {'voices': [{'id': i, 'label': label[i]} for i in ids], 'lines': {i: {} for i in built}}
    if looks:
        manifest['looks'] = looks
    keep = set()
    with tempfile.TemporaryDirectory() as tmp:
        for ln in data['lines']:
            cap = ' '.join(ln['caption'].split())
            name = hashlib.sha1(cap.encode()).hexdigest()[:12] + '.mp3'
            for vid in every:
                src = (ln.get('takes') or {}).get(vid)
                if not src:
                    continue
                if vid not in built:                    # a voice kept on file but not offered: its recording stays, nothing else
                    if not re.match(r'https?://', src):
                        keep.add(os.path.abspath(src if os.path.isabs(src) else os.path.join(ROOT, src)))
                    continue
                src = fetch(src, tmp)
                rel = 'voice/' + vid + '/' + name
                out = os.path.join(ROOT, rel)
                os.makedirs(os.path.dirname(out), exist_ok=True)
                if os.path.abspath(src) != os.path.abspath(out):
                    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', '-b:a', '96k', out + '.tmp.mp3'], check=True)
                    os.replace(out + '.tmp.mp3', out)
                # a voice whose take says the line differently (no "um", say) gives its own words in spokenBy
                words, ms = timings(cap, (ln.get('spokenBy') or {}).get(vid) or ln.get('spoken') or cap, out)
                manifest['lines'][vid][cap] = {'src': rel, 'ms': ms, 'words': words}
                keep.add(os.path.abspath(out))
    for folder, _, names in os.walk(VOICE):                 # recordings no line uses any more
        for f in names:
            full = os.path.join(folder, f)
            if f.endswith('.mp3') and os.path.abspath(full) not in keep:
                os.remove(full); print('  removed', os.path.relpath(full, ROOT))
    with open(os.path.join(VOICE, 'manifest.js'), 'w') as fh:
        fh.write("/* Cue's recorded lines, per voice: caption -> audio file, length and the start time of each caption word (ms). Generated by tools/build_voice.py from voice/lines.json */\n")
        fh.write('window.VOICE = ' + json.dumps(manifest, separators=(',', ':'), ensure_ascii=False) + ';\n')
    for vid in built:
        print(vid, len(manifest['lines'][vid]), 'of', len(data['lines']), 'lines')


if __name__ == '__main__':
    sys.exit(main())
