#!/usr/bin/env python3
"""Scan HTML files and replace Tailwind CDN script tags with a safe, integrity-free tag.
Usage: python remove_sri_tailwind.py --apply
If --apply is missing, runs a dry-run and prints matches.
"""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pattern = re.compile(r"<script\b[^>]*?src=[\"'][^\"']*cdn\.tailwindcss[^\"']*[\"'][^>]*?>\s*</script>", re.I | re.S)
replacement = '<script src="https://cdn.tailwindcss.com"></script>'

apply = '--apply' in sys.argv

matches = []
for p in root.rglob('*.html'):
    text = p.read_text(encoding='utf-8')
    if pattern.search(text):
        matches.append(p)
        if apply:
            new = pattern.sub(replacement, text)
            if new != text:
                p.write_text(new, encoding='utf-8')

print(f"Found {len(matches)} HTML files containing a Tailwind CDN script tag.")
if not apply:
    for m in matches[:200]:
        print(' -', m.relative_to(root))
else:
    print('Replaced script tags in', len(matches), 'files.')

if not matches:
    print('No changes necessary.')
