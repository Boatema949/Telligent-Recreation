#!/usr/bin/env python3
"""
Consolidate inline <style> blocks from root HTML files into assets/css/main.css.

Usage:
    python scripts/consolidate_styles.py
    python scripts/consolidate_styles.py --dry-run

What it does:
    - Scans root-level *.html files.
    - Extracts all internal <style>...</style> CSS.
    - Deduplicates selectors and duplicate properties.
    - Rewrites common image URLs to be relative to assets/css/main.css.
    - Writes the consolidated stylesheet to assets/css/main.css.
    - Removes internal <style> blocks from the HTML files.
    - Adds <link rel="stylesheet" href="assets/css/main.css"> to each <head>.
"""

from __future__ import annotations

import argparse
import re
from collections import OrderedDict
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CSS_OUT = ROOT / "assets" / "css" / "main.css"
LINK_TAG = '<link rel="stylesheet" href="assets/css/main.css">'

STYLE_RE = re.compile(
    r"<style\b(?P<attrs>[^>]*)>(?P<css>.*?)</style>",
    re.IGNORECASE | re.DOTALL,
)
HEAD_CLOSE_RE = re.compile(r"</head\s*>", re.IGNORECASE)
MAIN_CSS_LINK_RE = re.compile(
    r"<link\b[^>]*href=[\"']assets/css/main\.css[\"'][^>]*>",
    re.IGNORECASE,
)
CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)
URL_RE = re.compile(r"url\(\s*([\"']?)(?P<url>[^\"')]+)\1\s*\)", re.IGNORECASE)


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def root_html_files() -> list[Path]:
    return sorted(
        path for path in ROOT.glob("*.html")
        if path.is_file() and not path.name.lower().endswith(".bak.html")
    )


def strip_css_comments(css: str) -> str:
    return CSS_COMMENT_RE.sub("", css)


def split_top_level_rules(css: str) -> list[tuple[str, str]]:
    """Return (selector_or_at_rule, body) pairs from top-level CSS blocks."""
    rules: list[tuple[str, str]] = []
    i = 0
    n = len(css)

    while i < n:
      while i < n and css[i].isspace():
          i += 1

      selector_start = i
      while i < n and css[i] != "{":
          i += 1

      if i >= n:
          break

      selector = css[selector_start:i].strip()
      i += 1
      body_start = i
      depth = 1
      quote: str | None = None

      while i < n and depth:
          char = css[i]
          prev = css[i - 1] if i > 0 else ""
          if quote:
              if char == quote and prev != "\\":
                  quote = None
          elif char in ("'", '"'):
              quote = char
          elif char == "{":
              depth += 1
          elif char == "}":
              depth -= 1
          i += 1

      body = css[body_start:i - 1].strip()
      if selector and body:
          rules.append((selector, body))

    return rules


def split_declarations(body: str) -> OrderedDict[str, str]:
    """Parse a normal declaration body into an ordered property map."""
    declarations: OrderedDict[str, str] = OrderedDict()
    current: list[str] = []
    depth = 0
    quote: str | None = None

    def flush() -> None:
        raw = "".join(current).strip()
        current.clear()
        if ":" not in raw:
            return
        prop, value = raw.split(":", 1)
        prop = prop.strip().lower()
        value = value.strip()
        if prop and value:
            declarations[prop] = value

    for index, char in enumerate(body):
        prev = body[index - 1] if index else ""
        if quote:
            current.append(char)
            if char == quote and prev != "\\":
                quote = None
            continue
        if char in ("'", '"'):
            quote = char
            current.append(char)
            continue
        if char == "(":
            depth += 1
        elif char == ")" and depth:
            depth -= 1
        if char == ";" and depth == 0:
            flush()
        else:
            current.append(char)

    flush()
    return declarations


def normalize_selector(selector: str) -> str:
    return re.sub(r"\s+", " ", selector.strip())


def rewrite_asset_urls(css: str) -> str:
    existing_images = {
        path.name.lower(): path.name
        for path in (ROOT / "assets" / "img").glob("*")
        if path.is_file()
    }
    known_aliases = {
        "icampus.jpg": "icampus.jpg",
        "icampus.jpeg": "icampus.jpg",
        "icampus.png": "icampus.jpg",
        "logo..jpg": "logo.jpg",
        "logo.jpg": "logo.jpg",
        "logo..webp": "logo.webp",
        "logo.webp": "logo.webp",
    }

    def replace(match: re.Match[str]) -> str:
        raw_url = match.group("url").strip()
        if raw_url.startswith(("data:", "http://", "https://", "#")):
            return match.group(0)

        filename = Path(raw_url.split("?", 1)[0].split("#", 1)[0]).name
        lookup = known_aliases.get(filename.lower(), filename)
        target = existing_images.get(lookup.lower(), lookup)

        if target.lower() in existing_images or filename.lower() in known_aliases:
            return f'url("../img/{target}")'
        return match.group(0)

    return URL_RE.sub(replace, css)


def build_consolidated_css(css_blocks: list[str]) -> str:
    selector_props: OrderedDict[str, OrderedDict[str, str]] = OrderedDict()
    at_rules: OrderedDict[str, str] = OrderedDict()

    combined_css = "\n\n".join(strip_css_comments(block) for block in css_blocks)
    combined_css = rewrite_asset_urls(combined_css)

    for selector, body in split_top_level_rules(combined_css):
        selector = normalize_selector(selector)
        if selector.startswith("@"):
            body = re.sub(r"\s+", " ", body).strip()
            at_rules[f"{selector} {{{body}}}"] = body
            continue

        declarations = split_declarations(body)
        if not declarations:
            continue
        if selector not in selector_props:
            selector_props[selector] = OrderedDict()
        selector_props[selector].update(declarations)

    output: list[str] = [
        "/* Consolidated stylesheet generated by scripts/consolidate_styles.py. */",
        "",
    ]

    for selector, declarations in selector_props.items():
        output.append(f"{selector} {{")
        for prop, value in declarations.items():
            output.append(f"  {prop}: {value};")
        output.append("}")
        output.append("")

    for at_rule in at_rules:
        output.append(at_rule)
        output.append("")

    return "\n".join(output).rstrip() + "\n"


def remove_style_blocks(html: str) -> tuple[str, int, list[str]]:
    css_blocks: list[str] = []

    def collect(match: re.Match[str]) -> str:
        css_blocks.append(match.group("css").strip())
        return ""

    updated, count = STYLE_RE.subn(collect, html)
    return updated, count, css_blocks


def ensure_main_css_link(html: str) -> tuple[str, bool]:
    if MAIN_CSS_LINK_RE.search(html):
        return html, False

    if HEAD_CLOSE_RE.search(html):
        updated = HEAD_CLOSE_RE.sub(f"  {LINK_TAG}\n</head>", html, count=1)
        return updated, True

    return html, False


def consolidate(dry_run: bool = False) -> None:
    html_files = root_html_files()
    extracted_css: list[str] = []
    changed_files: list[Path] = []
    removed_style_count = 0
    inserted_link_count = 0

    html_updates: dict[Path, str] = {}

    for path in html_files:
        html = read_text(path)
        html, removed_count, css_blocks = remove_style_blocks(html)
        html, inserted_link = ensure_main_css_link(html)

        if css_blocks:
            extracted_css.extend(css_blocks)
        removed_style_count += removed_count
        inserted_link_count += int(inserted_link)

        original = read_text(path)
        if html != original:
            changed_files.append(path)
            html_updates[path] = html

    consolidated_css = build_consolidated_css(extracted_css)

    print(f"HTML files scanned: {len(html_files)}")
    print(f"Style blocks extracted: {removed_style_count}")
    print(f"Stylesheet links inserted: {inserted_link_count}")
    print(f"HTML files to update: {len(changed_files)}")
    print(f"Output stylesheet: {CSS_OUT.relative_to(ROOT)}")

    if dry_run:
        print("Dry run only; no files were changed.")
        return

    write_text(CSS_OUT, consolidated_css)
    for path, content in html_updates.items():
        write_text(path, content)

    print("Consolidation complete.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Consolidate root HTML <style> tags into assets/css/main.css.")
    parser.add_argument("--dry-run", action="store_true", help="Preview changes without writing files.")
    args = parser.parse_args()
    consolidate(dry_run=args.dry_run)


if __name__ == "__main__":
    main()
