#!/usr/bin/env python3
"""Generate a canonical, indexable-page sitemap for the Toolio GitHub Pages site."""
from datetime import date
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://mytoolio.github.io"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)

def last_modified(path: Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    try:
        value = subprocess.check_output(
            ["git", "log", "-1", "--format=%cs", "--", rel],
            cwd=ROOT, text=True, stderr=subprocess.DEVNULL
        ).strip()
        return value if re.fullmatch(r"\\d{4}-\\d{2}-\\d{2}", value) else date.today().isoformat()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return date.today().isoformat()

urls = {}
for page in sorted(ROOT.rglob("*.html")):
    rel = page.relative_to(ROOT).as_posix()
    if rel == "404.html" or any(part.startswith(".") for part in page.relative_to(ROOT).parts):
        continue
    html = page.read_text(encoding="utf-8", errors="replace")
    robots = re.search(r'<meta\\s+name=["\\']robots["\\']\\s+content=["\\']([^"\\']+)', html, re.I)
    if robots and "noindex" in robots.group(1).lower():
        continue
    canonical = re.search(r'<link\\s+rel=["\\']canonical["\\']\\s+href=["\\']([^"\\']+)', html, re.I)
    url = canonical.group(1).strip() if canonical else (BASE + "/" if rel == "index.html" else BASE + "/" + rel)
    if not url.startswith(BASE + "/") and url != BASE + "/":
        continue
    urls[url] = last_modified(page)

root = ET.Element(f"{{{NS}}}urlset")
for url, modified in sorted(urls.items()):
    entry = ET.SubElement(root, f"{{{NS}}}url")
    ET.SubElement(entry, f"{{{NS}}}loc").text = url
    ET.SubElement(entry, f"{{{NS}}}lastmod").text = modified

tree = ET.ElementTree(root)
ET.indent(tree, space="  ")
tree.write(ROOT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
print(f"Generated sitemap with {len(urls)} canonical, indexable HTML pages.")
