from pathlib import Path
import re

root = Path(r"c:\Users\mybdd\OneDrive\Desktop\DANSAM\Every thing coding\Internship Projects\Ischool Recreation")
files = sorted([p for p in root.glob('*.html') if p.name not in {'404.html'}])

for path in files:
    text = path.read_text(encoding='utf-8', errors='ignore')
    updated = text

    if '<meta name="description"' not in updated.lower():
        title = re.search(r'<title>(.*?)</title>', updated, re.I | re.S)
        if title:
            title_text = title.group(1).strip()
            description = f'Telligent University College portal for {title_text.lower()}.'
            description = re.sub(r'\s+', ' ', description).strip()
            updated = updated.replace(
                '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
                '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <meta name="description" content="{0}">'.format(description),
                1
            )

    if 'rel="icon"' not in updated.lower() and 'rel="shortcut icon"' not in updated.lower():
        updated = updated.replace(
            '<title>',
            '<link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg">\n  <title>',
            1
        )

    if 'aria-label="Search modules"' not in updated:
        updated = updated.replace(
            '        <button class="bg-slate-900 text-white rounded-full hover:bg-slate-800 transition flex items-center justify-center w-9 h-9 md:w-11 md:h-11 shrink-0">',
            '        <button class="bg-slate-900 text-white rounded-full hover:bg-slate-800 transition flex items-center justify-center w-9 h-9 md:w-11 md:h-11 shrink-0" aria-label="Search modules">',
            1
        )

    if updated != text:
        path.write_text(updated, encoding='utf-8')
        print(f'Updated {path.name}')
