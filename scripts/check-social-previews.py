"""Validate static social previews and the narrow production overlay."""
from pathlib import Path
from html.parser import HTMLParser
import importlib.util
import struct
from urllib.parse import urlparse

spec = importlib.util.spec_from_file_location("stage", "scripts/stage-handyhost-auto.py")
stage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stage)

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canon = []
        self.images = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and (key := attrs.get("property") or attrs.get("name")):
            if key.startswith(("og:", "twitter:")):
                assert key not in self.meta, key
                self.meta[key] = attrs["content"]
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canon.append(attrs["href"])
        if tag == "img":
            self.images.append(attrs["src"])

def parse(data):
    page = Page()
    page.feed(data.decode("utf-8"))
    return page

for path in ["index.html", *sorted(stage.SOCIAL_PAGES | stage.BP_PAGES)]:
    raw = Path(path).read_bytes()
    page = parse(raw)
    assert len(page.canon) == 1
    assert page.canon[0] == page.meta["og:url"]
    assert page.meta["og:title"] and page.meta["og:description"]
    assert page.meta["twitter:card"] == "summary_large_image"
    assert page.meta["twitter:image"] == page.meta["og:image"]
    img = urlparse(page.meta["og:image"])
    assert img.scheme == "https" and img.netloc == "irodger.ru"
    assert page.meta["og:image:type"] == "image/png"
    assert (page.meta["og:image:width"], page.meta["og:image:height"]) == ("1200", "630")
    name = img.path.lstrip("/")
    assert stage.allowed(name) and name.startswith("home-og-")
    png = Path(name).read_bytes()
    assert png[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", png[16:24]) == (1200, 630)
    assert len(png) < 1024 * 1024
    if path in stage.SOCIAL_PAGES:
        live = b"<head><title>Live</title></head><body>Do not change</body>"
        meta = stage.social_block(raw)
        changed = stage.overlay_social(live, None, meta)
        assert changed.replace(meta + b"\n", b"") == live
        assert stage.overlay_social(changed, None, meta) == changed
        try:
            stage.overlay_social(live.replace(b"</head>", b'<meta property="og:title" content="other"></head>'), None, meta)
        except ValueError:
            pass
        else:
            raise AssertionError("Conflicting live metadata not rejected")
    if path in stage.BP_PAGES:
        short = path == stage.BP_SHORT
        public = parse(stage.block_punks_live(raw, short))
        assert len(public.images) == 44
        prefix = "../" if short else "../../"
        assert all(i.startswith(prefix + "home-bp-") and Path(i[len(prefix):]).is_file() for i in public.images)
        assert page.canon == ["https://irodger.ru/block-punks/"]
        assert public.meta == page.meta
    print("PASS", path)
