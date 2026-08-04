#!/usr/bin/env python3
"""
Analyze HTML pages for src/ clean-architecture migration progress.

Usage:
    python tools/analyze_src_migration.py
    python tools/analyze_src_migration.py --json
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

WORKSPACE = Path(__file__).resolve().parents[1]
PUBLIC_PAGES = {
    "Index Recreation.html",
    "Recover Password.html",
    "Authenticate.html",
}

PILOT_PAGES = {
    "Search Students.html",
    "View student details.html",
}

LEVEL4_PATTERN = re.compile(r'src/presentation/pages/')
SESSION_GUARD_PATTERN = re.compile(r'src/bootstrap/session-guard\.js')
INLINE_SESSION_PATTERN = re.compile(r'async function requireSession\s*\(')
SHARED_UTILS_PATTERN = re.compile(r'\bcreateRow\s*\(|\bcreateTableFilter\s*\(')
INIT_PAGE_PATTERN = re.compile(r'\binitPage\s*\(')


def classify_page(path: Path) -> dict:
    content = path.read_text(encoding="utf-8")
    name = path.name

    if name in PUBLIC_PAGES:
        level = 1
    elif LEVEL4_PATTERN.search(content):
        level = 4
    elif SHARED_UTILS_PATTERN.search(content):
        level = 3
    elif "assets/shared.css" in content and "assets/shared.js" in content:
        level = 2
    else:
        level = 0

    return {
        "page": name,
        "level": level,
        "has_session_guard": bool(SESSION_GUARD_PATTERN.search(content)),
        "has_inline_require_session": bool(INLINE_SESSION_PATTERN.search(content)),
        "uses_shared_utils": bool(SHARED_UTILS_PATTERN.search(content)),
        "uses_init_page_module": bool(INIT_PAGE_PATTERN.search(content)),
        "is_pilot": name in PILOT_PAGES,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze src/ migration status")
    parser.add_argument("--json", action="store_true", help="Print JSON report")
    args = parser.parse_args()

    pages = sorted(WORKSPACE.glob("*.html"))
    rows = [classify_page(page) for page in pages]

    summary = {
        "total_pages": len(rows),
        "by_level": {str(i): sum(1 for row in rows if row["level"] == i) for i in range(5)},
        "pilot_pages_at_level_4": [row["page"] for row in rows if row["is_pilot"] and row["level"] == 4],
        "inline_require_session_remaining": [
            row["page"] for row in rows if row["has_inline_require_session"]
        ],
        "next_student_cluster": [
            "Find Student.html",
            "Students.html",
            "Current Students.html",
            "Registered Students.html",
            "Delete Student.html",
            "Reset student password.html",
            "Change Student ID.html",
        ],
        "pages": rows,
    }

    if args.json:
        print(json.dumps(summary, indent=2))
        return

    print("iCampus src/ migration analysis")
    print("=" * 40)
    print(f"Total HTML pages: {summary['total_pages']}")
    print()
    print("Migration depth:")
    labels = {
        "0": "Stub (missing shared assets)",
        "1": "Public/auth only",
        "2": "Shared assets + session guard",
        "3": "Shared.js utility refactor",
        "4": "src/ page modules (initPage + use cases)",
    }
    for key, label in labels.items():
        print(f"  Level {key}: {summary['by_level'][key]:4d}  {label}")

    print()
    print(f"Pilot pages at level 4: {', '.join(summary['pilot_pages_at_level_4']) or 'none'}")
    inline = summary["inline_require_session_remaining"]
    print(f"Pages with inline requireSession(): {len(inline)}")
    if inline:
        for page in inline[:10]:
            print(f"  - {page}")
        if len(inline) > 10:
            print(f"  ... and {len(inline) - 10} more")

    remaining = summary["total_pages"] - summary["by_level"]["4"]
    print()
    print(f"Remaining pages for src/ module migration: {remaining}")
    print("Suggested next cluster: student-related pages listed in report (--json).")


if __name__ == "__main__":
    main()
