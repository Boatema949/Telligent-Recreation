#!/usr/bin/env python3
import re
from pathlib import Path

root = Path('.')
html_files = list(root.rglob('*.html'))

patterns = [
    re.compile(r'<div[^>]*class=["\"][^"\"]*\brounded-2xl\b[^"\"]*["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*id=["\"]dashboardSummary["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*class=["\"][^"\"]*\b(card-item|icon-card)\b[^"\"]*["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<section[^>]*id=["\"][^"\"]*(dashboard|stats|summary)[^"\"]*["\"][^>]*>.*?</section>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*class=["\"][^"\"]*\bstat-card\b[^"\"]*["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*class=["\"][^"\"]*\bicon-wrap\b[^"\"]*["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*class=["\"][^"\"]*\b(icon-only|tile-icon|icon-tile)\b[^"\"]*["\"][^>]*>.*?</div>', re.DOTALL | re.IGNORECASE),
    re.compile(r'<div[^>]*>\s*<i[^>]*class=["\"][^"\"]*fa[^"\"]*["\"][^>]*>.*?</i>\s*(?:<p[^>]*>.*?</p>\s*)?</div>', re.DOTALL | re.IGNORECASE),
]

changed_files = []
for f in html_files:
    text = f.read_text(encoding='utf-8')
    orig = text
    for pat in patterns:
        text = pat.sub('', text)
    text = re.sub(r"\n\s*\n\s*\n+", '\n\n', text)
    if text != orig:
        bak = f.with_suffix(f.suffix + '.bak')
        bak.write_text(orig, encoding='utf-8')
        f.write_text(text, encoding='utf-8')
        changed_files.append(str(f))

print(f"Scanned {len(html_files)} HTML files")
print(f"Modified {len(changed_files)} files")
for p in changed_files:
    print(p)
