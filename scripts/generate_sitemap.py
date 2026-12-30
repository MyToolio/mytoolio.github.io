#!/usr/bin/env python3
"""Generate Toolio's sitemap from canonical, indexable HTML pages."""
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://mytoolio.github.io"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)

class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical = None
        self.noindex = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag.lower() == "link" and (attrs.get("rel") or "").lower() == "canonical":
            self.canonical = attrs.get("href")
        if tag.lower() == "meta" and (attrs.get("name") or "").lower() == "robots":
            self.noindex = "noindex" in (attrs.get("content") or "").lower()

def last_modified(page):
    rel = page.relative_to(ROOT).as_posix()
    try:
        value = subprocess.check_output(
            ["git", "log", "-1", "--format=%cs", "--", rel],
            cwd=ROOT, text=True, stderr=subprocess.DEVNULL
        ).strip()
        return date.fromisoformat(value).isoformat()
    except (subprocess.CalledProcessError, ValueError, FileNotFoundError):
        return date.today().isoformat()

urls = {}
for page in sorted(ROOT.rglob("*.html")):
    rel = page.relative_to(ROOT)
    if rel.as_posix() == "404.html" or any(part.startswith(".") for part in rel.parts):
        continue
    parser = PageMetadata()
    parser.feed(page.read_text(encoding="utf-8", errors="replace"))
    if parser.noindex:
        continue
    url = parser.canonical or (BASE + "/" if rel.as_posix() == "index.html" else BASE + "/" + rel.as_posix())
    url = url.strip()
    if url != BASE + "/" and not url.startswith(BASE + "/"):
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
