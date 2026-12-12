#!/usr/bin/env python3
"""Local preview that looks after itself.

Run it once and leave it running:

    python3 tools/preview.py

It serves the site, opens it in the browser, pulls new commits from GitHub every few seconds,
and reloads the open page whenever a file changes (a pull or a local edit). Nothing is cached.
Stop it with Ctrl+C.
"""
import http.server, os, socket, subprocess, sys, threading, time, webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = next((int(a) for a in sys.argv[1:] if a.isdigit()), 4321)
PULL_EVERY = 5          # seconds between checks for new commits
WATCH = ('.html', '.css', '.js', '.json', '.svg', '.webp', '.png', '.jpg', '.mp3', '.pdf')
RELOAD = b"""<script>(function () {
  var seen = null;
  setInterval(function () {
    fetch('/__version', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (v) {
      if (seen === null) seen = v; else if (v !== seen) location.reload();
    }).catch(function () {});
  }, 1500);
})();</script>"""


def version():
    """Changes whenever any file the site uses changes."""
    newest, count = 0, 0
    for folder, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != '__pycache__']
        for name in files:
            if name.endswith(WATCH):
                count += 1
                try:
                    newest = max(newest, os.stat(os.path.join(folder, name)).st_mtime_ns)
                except OSError:
                    pass
    return '%d-%d' % (newest, count)


def git(*args):
    return subprocess.run(('git',) + args, cwd=ROOT, capture_output=True, text=True)


def keep_pulling():
    branch = git('rev-parse', '--abbrev-ref', 'HEAD').stdout.strip()
    if not branch or branch == 'HEAD':
        print('  Not on a branch, so new commits will not be pulled.')
        return
    print('  Pulling "%s" from GitHub every %d seconds.' % (branch, PULL_EVERY))
    warned = ''
    while True:
        before = git('rev-parse', 'HEAD').stdout.strip()
        result = git('pull', '--ff-only', '--quiet', 'origin', branch)
        after = git('rev-parse', 'HEAD').stdout.strip()
        if result.returncode == 0:
            warned = ''
            if after != before:
                print('  Updated to: ' + git('log', '--oneline', '-1').stdout.strip())
        else:
            problem = (result.stderr.strip().splitlines() or ['unknown error'])[-1]
            if problem != warned:
                warned = problem
                print('  Could not pull (will keep trying): ' + problem)
        time.sleep(PULL_EVERY)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass

    def page(self, path, status=200):
        with open(path, 'rb') as f:
            body = f.read()
        cut = body.rfind(b'</body>')
        body = body[:cut] + RELOAD + body[cut:] if cut >= 0 else body + RELOAD
        self.send_response(status)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split('?')[0] == '/__version':
            body = version().encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, 'index.html')
        if path.endswith('.html') and os.path.isfile(path):
            return self.page(path)
        if not os.path.exists(path) and os.path.isfile(os.path.join(ROOT, '404.html')):
            return self.page(os.path.join(ROOT, '404.html'), 404)
        super().do_GET()


def free_port(port):
    for candidate in range(port, port + 30):
        with socket.socket() as s:
            if s.connect_ex(('127.0.0.1', candidate)) != 0:
                return candidate
    return port


if __name__ == '__main__':
    port = free_port(PORT)
    url = 'http://localhost:%d/' % port
    server = http.server.ThreadingHTTPServer(('', port), Handler)
    print('\n  Preview: ' + url)
    threading.Thread(target=keep_pulling, daemon=True).start()
    print('  The page reloads by itself when anything changes. Leave this window open; Ctrl+C stops it.\n')
    if '--no-open' not in sys.argv:
        threading.Timer(.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n  Preview stopped.')
