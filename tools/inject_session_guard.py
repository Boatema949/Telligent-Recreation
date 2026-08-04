#!/usr/bin/env python3
"""Inject session guard module into protected HTML pages."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GUARD_SNIPPET = '<script type="module" src="src/bootstrap/session-guard.js"></script>'
PUBLIC_PAGES = {
    'Index Recreation.html',
    'Recover Password.html',
    'Authenticate.html',
}


def inject_guard(path: Path) -> bool:
    text = path.read_text(encoding='utf-8')
    if GUARD_SNIPPET in text:
        return False
    if '</body>' not in text:
        return False

    updated = text.replace('</body>', f'  {GUARD_SNIPPET}\n</body>', 1)
    path.write_text(updated, encoding='utf-8')
    return True


def main() -> None:
    updated = 0
    skipped = 0

    for html_file in sorted(ROOT.glob('*.html')):
        if html_file.name in PUBLIC_PAGES:
            skipped += 1
            continue
        if inject_guard(html_file):
            updated += 1
            print(f'Injected: {html_file.name}')
        else:
            skipped += 1

    print(f'Done. Updated {updated} file(s), skipped {skipped} file(s).')


if __name__ == '__main__':
    main()
