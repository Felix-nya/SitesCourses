"""Build the static site and verify every file in the release archive."""
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parent
if len(sys.argv) > 2:
    raise SystemExit("Usage: python release.py [https://example.org]")
subprocess.run(["node", "release.test.js"], cwd=root, check=True)
subprocess.run(["node", "build.js", *sys.argv[1:]], cwd=root, check=True)
dist = root / "dist"
archive = root / "ZileSharp.zip"
names = ["index.html", "style.css", "favicon.svg", "zilesharp.js", "404.html", "robots.txt"]
names.extend(["privacy.html","terms.html"])
names.extend(f"{slug}/index.html" for slug in ("linq", "types", "signals", "reflection", "async"))
if (dist / "sitemap.xml").exists():
    names.append("sitemap.xml")
for verification in ("yandex_ec7433dde268d8e1.html", "google949475eaf2679a4f.html"):
    if (dist / verification).exists():
        names.append(verification)
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as package:
    for name in names:
        package.write(dist / name, name)
with zipfile.ZipFile(archive) as package:
    if package.namelist() != names or any(package.read(n) != (dist / n).read_bytes() for n in names):
        raise SystemExit("Package verification failed")
print(f"{archive.name} verified, {archive.stat().st_size:,} bytes")
