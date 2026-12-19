#!/usr/bin/env bash
# Run before every push: tools/check.sh
# Checks the text files of the site for the mistakes that have broken pages before.
cd "$(dirname "$0")/.." || exit 1
fail=0
files=$(git ls-files '*.html' '*.js' '*.css' '*.md' '*.json' '*.py')

# 1. Text saved in the wrong encoding (’ becomes â€™, · becomes Â·).
bad=$(grep -lP '\xC3\xA2\xC2\x80|\xC3\xA2\xE2\x82\xAC|\xC3\xA2\xE2\x80|\xC3\x82\xC2[\xA0-\xBF]|\xC3\x83\xC2[\x80-\xBF]|\xEF\xBF\xBD' $files)
if [ -n "$bad" ]; then
  echo "WRONG ENCODING (restore from git, save as UTF-8):"; echo "$bad" | sed 's/^/  /'; fail=1
fi

# 2. Files that are not valid UTF-8, or start with a byte order mark.
for f in $files; do
  iconv -f utf-8 -t utf-8 "$f" >/dev/null 2>&1 || { echo "NOT UTF-8: $f"; fail=1; }
  [ "$(head -c 3 "$f" | od -An -tx1 | tr -d ' ')" = "efbbbf" ] && { echo "BYTE ORDER MARK: $f"; fail=1; }
done

# 3. Pages must share one cache version (voice/manifest.js keeps its own).
vers=$(grep -ohE '[A-Za-z0-9_./-]+\.(css|js)\?v=[0-9a-z]+' $(git ls-files '*.html') | grep -v manifest | sed 's/.*?v=//' | sort -u)
if [ "$(echo "$vers" | wc -l)" -gt 1 ]; then
  echo "MIXED ?v= VERSIONS: $(echo $vers)"; fail=1
fi

# 4. Pictures pasted into pages as base64 (warning only).
for f in $(git ls-files '*.html' '*.css'); do
  n=$(grep -o 'data:image/[a-z+]*;base64' "$f" | wc -l)
  [ "$n" -gt 0 ] && [ "$(wc -c < "$f")" -gt 100000 ] && echo "warning: $f carries $n base64 pictures; use files in media/photos instead"
done

[ $fail -eq 0 ] && echo "All checks passed."
exit $fail
