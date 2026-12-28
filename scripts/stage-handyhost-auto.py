"""Stage an allowlisted, non-deleting homepage patch from Git, with drift checks."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import Request, urlopen

BOOTSTRAP = "0c2ee81cc8dba41923dc1807ec965a3b752442f9"
BOOTSTRAP_INDEX = "2ad3f2f8ed4219d1c00bb660fea7ca6cbe91a7103c8473db254253743351ddbd"
SITE_REPO = "https://github.com/irodger/irodger.github.io.git"
PROD = "https://irodger.ru"
MARKER = "home-deploy-state.js"
REQUIRED_COMPAT = "projects/backlog-defence/index.html"
# Only the social metadata of already published project pages may be overlaid.
SOCIAL_PAGES = {
    "shaft-shift/index.html",
    "projects/backlog-defence/index.html",
    "projects/quarto-tournament/index.html",
    "projects/voiti-vaiti/index.html",
}
BP_PAGE = "projects/block-punks/index.html"
BP_SHORT = "block-punks/index.html"
BP_PAGES = {BP_PAGE, BP_SHORT}
SOCIAL_BLOCK = re.compile(rb"<!-- social-preview:start -->.*?<!-- social-preview:end -->", re.S)
SHA = re.compile(r"[0-9a-f]{40}")
AUTO_PATH = re.compile(r"home-[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*\.(?:js|css|png|svg|webp|mp4|webm)")


def allowed(path):
    return path != MARKER and (path == "index.html" or bool(AUTO_PATH.fullmatch(path)))


def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args], timeout=100)


def fingerprint(payload):
    return None if payload is None else hashlib.sha256(payload).hexdigest()


def marker(payload):
    if payload is None:
        return BOOTSTRAP
    m = re.fullmatch(rb"// HandyHost deployed ([0-9a-f]{40})\n", payload)
    if not m:
        raise ValueError("Invalid live deployment revision")
    return m.group(1).decode()


def to_live(path, payload):
    if path != "index.html":
        return payload
    return payload.replace(b'src="portfolio-analytics.mjs?', b'src="portfolio-analytics.js?')


def social_block(payload):
    if payload is None:
        return None
    found = SOCIAL_BLOCK.findall(payload)
    if len(found) > 1:
        raise ValueError("Duplicate social-preview blocks")
    return found[0] if found else None


def overlay_social(live, previous, desired):
    """Preserve absolutely all live content except the marked metadata."""
    old = social_block(live)
    if old == desired:
        return live
    if old != previous:
        raise ValueError("Live social metadata has drifted")
    if old is not None:
        return live.replace(old, desired, 1)
    if (live.count(b"</head>") != 1 or re.search(
            rb'(?:property=["\']og:|name=["\']twitter:|rel=["\']canonical)', live, re.I)):
        raise ValueError("Cannot safely add social metadata to live document")
    return live.replace(b"</head>", desired + b"\n</head>", 1)


def block_punks_live(payload, short=False):
    """Serve the existing complete project story using the deployed root assets."""
    if social_block(payload) is None:
        return None
    if short:
        payload = payload.replace(b'src="../portfolio-analytics.mjs"', b'src="../portfolio-analytics.js"')
        for name in re.findall(rb'\.\./(home-[a-z0-9.-]+)', payload):
            if not Path(name.decode("ascii")).is_file():
                raise ValueError(f"Missing canonical root asset: {name!r}")
        if b'./portraits/' in payload or b'./screens/' in payload:
            raise ValueError("Unmapped short Block Punks asset")
        return payload
    payload = payload.replace(b'href="./block-punks.css?', b'href="../../home-block-punks.css?')
    payload = payload.replace(b'<body>', b'<body class="bp-document">', 1)
    payload = payload.replace(b'src="../../portfolio-analytics.mjs"', b'src="../../portfolio-analytics.js"')
    payload = re.sub(rb'\./portraits/([a-z0-9-]+\.webp)', lambda m: b'../../home-bp-portrait-' + m.group(1), payload)
    payload = re.sub(rb'\./screens/([a-z0-9-]+\.webp)', lambda m: b'../../home-bp-screen-' + m.group(1), payload)
    for name in re.findall(rb'\.\./\.\./(home-[a-z0-9.-]+)', payload):
        if not Path(name.decode("ascii")).is_file():
            raise ValueError(f"Missing canonical root asset: {name!r}")
    if b'./portraits/' in payload or b'./screens/' in payload:
        raise ValueError("Unmapped Block Punks asset")
    return payload


def pull(path, rev):
    name = "" if path == "index.html" else quote(path, safe="/")
    try:
        request = Request(f"{PROD}/{name}?deploy={rev}", headers={"Cache-Control": "no-cache"})
        with urlopen(request, timeout=16) as response:
            if response.url.split("/")[2] != "irodger.ru":
                raise ValueError(f"Unexpected redirect for {path}")
            body = response.read(24 * 1024 * 1024 + 1)
            if len(body) > 24 * 1024 * 1024:
                raise ValueError(f"File too large: {path}")
            return body, response.headers.get_content_type()
    except HTTPError as exc:
        if exc.code == 404:
            return None, None
        raise


def stage(work, rev):
    remote_marker, _ = pull(MARKER, rev)
    previous = marker(remote_marker)
    rel = urlopen(
        f"https://api.github.com/repos/irodger/irodger.github.io/compare/{previous}...{rev}",
        timeout=16,
    )
    with rel as page:
        relationship = json.load(page)["status"]
    if relationship not in ("ahead", "identical"):
        raise ValueError("Production has a newer or divergent Git revision; refusing deployment")
    repo = work / "history"
    repo.mkdir()
    git(repo, "init", "--bare", "--quiet")
    git(repo, "fetch", "--quiet", "--depth=1", "--no-tags", SITE_REPO, *dict.fromkeys((previous, rev)))
    names = git(repo, "diff", "--name-only", "--diff-filter=ACMRT", "--no-renames", "-z", previous, rev)
    paths = sorted({os.fsdecode(n) for n in names.split(b"\0") if n and allowed(os.fsdecode(n))} | {"index.html"})
    if len(paths) > 80:
        raise ValueError("Homepage change exceeds safe deployment limit")
    snapshots = {MARKER: fingerprint(remote_marker)}
    selected = []
    for path in paths:
        source = Path(path)
        if source.is_symlink() or not source.is_file():
            raise ValueError(f"Not a regular repository file: {path}")
        raw = source.read_bytes()
        assert raw == git(repo, "show", f"{rev}:{path}"), path
        desired = to_live(path, raw)
        seen, _ = pull(path, rev)
        snapshots[path] = fingerprint(seen)
        if seen != desired:
            try:
                before = to_live(path, git(repo, "show", f"{previous}:{path}"))
            except subprocess.CalledProcessError:
                before = None
            # One-time migration: the initial homepage was already published before the marker existed.
            accepted_bootstrap = path == "index.html" and remote_marker is None and snapshots[path] == BOOTSTRAP_INDEX
            if seen != before and not accepted_bootstrap:
                raise ValueError(f"Live file does not match Git baseline: {path}")
        source.write_bytes(desired)
        if seen != desired or path == "index.html":
            selected.append(path)
    changed = {os.fsdecode(n) for n in names.split(b"\0") if n}
    for path in sorted(changed & (SOCIAL_PAGES | BP_PAGES)):
        source = Path(path)
        if source.is_symlink() or not source.is_file():
            raise ValueError(f"Not a regular social page: {path}")
        raw = source.read_bytes()
        assert raw == git(repo, "show", f"{rev}:{path}"), path
        desired_meta = social_block(raw)
        if desired_meta is None:
            continue
        try:
            before = git(repo, "show", f"{previous}:{path}")
        except subprocess.CalledProcessError:
            before = None
        old_meta = social_block(before)
        if path not in BP_PAGES and desired_meta == old_meta:
            continue
        live, _ = pull(path, rev)
        snapshots[path] = fingerprint(live)
        if path in BP_PAGES:
            desired = block_punks_live(raw, path == BP_SHORT)
            expected = block_punks_live(before, path == BP_SHORT) if before is not None else None
            if live not in (expected, desired):
                raise ValueError("Block Punks direct page has drifted")
        else:
            if live is None:
                raise ValueError(f"Missing live social page: {path}")
            desired = overlay_social(live, old_meta, desired_meta)
        source.write_bytes(desired)
        if live != desired:
            selected.append(path)
    # The receiver requires this companion. Preserve live bytes, apart from the
    # narrowly scoped social overlay above; never overwrite the published story.
    compat, _ = pull(REQUIRED_COMPAT, rev)
    if not compat or b'src="../../portfolio-analytics.js"' not in compat:
        raise ValueError("Cannot verify the receiver's required unchanged companion page")
    if REQUIRED_COMPAT in selected and fingerprint(compat) != snapshots[REQUIRED_COMPAT]:
        raise ValueError("Companion page changed during staging")
    if REQUIRED_COMPAT not in selected:
        snapshots[REQUIRED_COMPAT] = fingerprint(compat)
        Path(REQUIRED_COMPAT).write_bytes(compat)
    Path(MARKER).write_text(f"// HandyHost deployed {rev}\n", encoding="ascii")
    selected = [x for x in selected if x not in ("index.html", REQUIRED_COMPAT)] + [REQUIRED_COMPAT, "index.html", MARKER]
    if len(selected) > 80:
        raise ValueError("Homepage and social preview change exceeds safe deployment limit")
    (work / "files").write_text("".join(x + "\n" for x in selected), encoding="ascii")
    (work / "auto-before.json").write_text(json.dumps(snapshots), encoding="ascii")
    print(f"Prepared homepage SSH overlay: {len(selected)} files; no deletions")


def recheck(work, rev):
    snapshots = json.loads((work / "auto-before.json").read_text())
    for path, expected in snapshots.items():
        body, _ = pull(path, rev + "-preflight")
        if fingerprint(body) != expected:
            raise ValueError(f"Production changed while preparing deployment: {path}")


def mime(work, rev):
    for path in (work / "files").read_text().splitlines():
        if not path.endswith((".js", ".css", ".webp", ".png", ".html")):
            continue
        data, mime_type = pull(path, rev + "-mime")
        permitted = {
            ".js": {"text/javascript", "application/javascript"},
            ".css": {"text/css"},
            ".webp": {"image/webp"},
            ".png": {"image/png"},
            ".html": {"text/html"},
        }
        if data is None or mime_type not in permitted[Path(path).suffix]:
            raise ValueError(f"Wrong MIME for {path}: {mime_type}")


if __name__ == "__main__":
    mode, work, domain, rev = sys.argv[1:]
    if mode not in {"stage", "recheck", "mime"} or domain != PROD or not SHA.fullmatch(rev):
        raise SystemExit("Invalid staging parameters")
    globals()[mode](Path(work), rev)
