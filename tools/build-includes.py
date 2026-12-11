#!/usr/bin/env python3
"""Copy includes/header.html and includes/footer.html into every page.

The header and footer used to be downloaded with JavaScript after the page
loaded, which made the menu pop in late. They are now written straight into
each page. Edit includes/header.html or includes/footer.html, then run:

    python3 tools/build-includes.py

Every page between the HEADER/FOOTER markers is refreshed. Safe to re-run.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HEADER = (ROOT / "includes/header.html").read_text().strip("\n")
FOOTER = (ROOT / "includes/footer.html").read_text().strip("\n")
H0, H1 = "<!-- HEADER:START (generated from includes/header.html) -->", "<!-- HEADER:END -->"
F0, F1 = "<!-- FOOTER:START (generated from includes/footer.html) -->", "<!-- FOOTER:END -->"

def put(text, start, end, block, fallback):
    new = f"{start}\n{block}\n{end}"
    if start in text:
        return re.sub(re.escape(start) + r".*?" + re.escape(end), lambda m: new, text, count=1, flags=re.S)
    return fallback(text, new)

def first_header(text, new):
    # First run: replace the placeholder <header id="seo-nav"> block.
    m = re.search(r'[ \t]*<header id="seo-nav">.*?</header>', text, flags=re.S)
    if not m:
        raise SystemExit("no seo-nav header found")
    return text[:m.start()] + new + text[m.end():]

def first_footer(text, new):
    # First run: footer goes right after </main> (the old JS put it after #content).
    if text.count("</main>") != 1:
        raise SystemExit("expected exactly one </main>")
    return text.replace("</main>", "</main>\n" + new, 1)

MENU = {"", "about", "services", "creations", "apps", "lab", "blog", "faq", "contact"}

def header_for(page):
    # Mark the menu link of the page's section (blog posts -> Blog, /lab/2/ -> Lab) as
    # current, in both menus. The mobile menu is copied from them, so it gets it too.
    parts = page.relative_to(ROOT).parts[:-1]
    section = parts[0] if parts else ""
    if section not in MENU:
        return HEADER
    href = "/" + (section + "/" if section else "")
    return re.sub(r'<li class="">(\s*)<a class="" href="' + re.escape(href) + '">',
                  r'<li class="current-menu-ancestor">\1<a class="current-menu-item" href="' + href + '" aria-current="page">',
                  HEADER)

changed = 0
for page in sorted(ROOT.rglob("index.html")):
    if ".git" in page.parts or "includes" in page.parts:
        continue
    text = page.read_text()
    if 'id="content"' not in text or "js/app." not in text:
        continue
    out = put(text, H0, H1, header_for(page), first_header)
    out = put(out, F0, F1, FOOTER, first_footer)
    if out != text:
        page.write_text(out)
        changed += 1
        print("updated", page.relative_to(ROOT))
print(f"{changed} page(s) updated")
