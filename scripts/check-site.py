#!/usr/bin/env python3
"""Check built internal links, assets, anchors, search targets and core journeys."""
import json
import re
import sys
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public").resolve()
if not (root / "en/index.html").is_file():
    sys.exit(f"No built English homepage in {root}")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.refs = set(), []
        self.refresh, self.canonical = "", ""
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            self.refresh = attrs.get("content", "")
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href", "")
        if "id" in attrs:
            self.ids.add(attrs["id"])
        key = "href" if tag in ("a", "link") else "src" if tag in ("img", "script") else None
        if key and attrs.get(key):
            self.refs.append(attrs[key])


pages = {path: Page(path) for path in root.rglob("*.html")}
errors = set()


def check(source, ref, current):
    url = urlsplit(ref)
    if url.scheme or url.netloc:
        return
    if not url.path:
        target = current
    else:
        target = (root / unquote(url.path.lstrip("/"))) if url.path.startswith("/") else current.parent / unquote(url.path)
        target = target.resolve()
        if target.is_dir():
            target = target / "index.html"
    if not target.exists():
        errors.add(f"{source}: missing target {ref}")
    elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
        errors.add(f"{source}: missing anchor {ref}")


for path, page in pages.items():
    for ref in page.refs:
        check(path.relative_to(root), ref, path)

for path in root.glob("*/search.json"):
    for entry in json.loads(path.read_text()):
        if not entry.get("u"):
            errors.add(f"{path.relative_to(root)}: missing search destination for {entry.get('t')}")
        else:
            check(path.relative_to(root), entry["u"], path.parent / "index.html")

expected = {
    "developers": ["Getting Started", "Libraries & Documentation", "Smart contracts", "Node Software", "Protocol & CHIPs"],
    "community": ["Organizations & Initiatives", "Social Channels & Meetups", "Podcasts & Media", "Funding & Hackathons", "Community Links"],
    "use-bitcoin-cash": ["Spend on goods and services", "Pay by card in shops and online", "Find a shop near you", "Find places to spend online", "Discover more BCH projects"],
    "tokens-defi": ["Trade, collect or borrow", "Receive CashTokens in your wallet", "Discover more BCH projects"],
}
for route, headings in expected.items():
    path = root / "en" / route / "index.html"
    if not path.exists():
        errors.add(f"Missing journey: /en/{route}/")
        continue
    main = path.read_text().split('<main id="main">', 1)[-1].split("</main>", 1)[0]
    actual = [unescape(re.sub("<[^>]+>", "", value)) for value in re.findall(r"<h2[^>]*>(.*?)</h2>", main, re.S)]
    if actual != headings:
        errors.add(f"/en/{route}/: expected {headings}, got {actual}")
    if "Lorem ipsum" in main:
        errors.add(f"/en/{route}/: placeholder copy remains")

# The retired Learn overview remains a localized compatibility redirect only.
for search_path in root.glob("*/search.json"):
    locale = search_path.parent.name
    old_route = f"/{locale}/learn/"
    target = f"/{locale}/about-bitcoin-cash/"
    redirect_path = search_path.parent / "learn/index.html"
    if not redirect_path.exists():
        errors.add(f"Missing Learn compatibility redirect: {old_route}")
        continue
    redirect = pages[redirect_path]
    if redirect.refresh != f"0; url={target}":
        errors.add(f"{old_route}: missing localized refresh to {target}")
    if urlsplit(redirect.canonical).path != target:
        errors.add(f"{old_route}: missing destination canonical")
    for entry in json.loads(search_path.read_text()):
        if urlsplit(entry.get("u", "")).path.rstrip("/") == old_route.rstrip("/"):
            errors.add(f"{search_path.relative_to(root)}: retired Learn overview indexed")

if errors:
    print("\n".join(sorted(errors)[:30]))
    print(f"FAIL: {len(errors)} internal reference or journey errors.")
    sys.exit(1)
print(f"PASS: {len(pages)} HTML pages; internal links/assets/anchors, search targets, and core journey section order.")
