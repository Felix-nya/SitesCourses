"""Check Telegram getMe via a named Worker before switching delivery."""
import hashlib
import hmac
from http.client import HTTPSConnection
import json
import os
from pathlib import Path
import re
import sys
import tempfile
import time

folder = Path.home() / ".local/share/zilecode"
host = sys.argv[1].removeprefix("https://").rstrip("/").lower()
if not re.fullmatch(r"[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev", host):
    sys.exit("Expected a workers.dev hostname")

token = json.loads((folder / "telegram.json").read_text())["token"]
stamp = str(int(time.time()))
body = '{"check":true}'
signature = hmac.new(token.encode(), f"zilecode-v1\n{stamp}\n{body}".encode(), hashlib.sha256)
conn = HTTPSConnection(host, timeout=20)
try:
    conn.request("POST", "/notify", body, {"Content-Type":"application/json",
                 "X-Time":stamp, "X-Signature":signature.hexdigest().upper()})
    result = conn.getresponse()
    if result.status != 200 or json.loads(result.read(512)).get("ok") is not True:
        sys.exit(f"Worker check failed (HTTP {result.status}). Route unchanged.")
finally:
    conn.close()
with tempfile.NamedTemporaryFile("w", dir=folder, delete=False) as route:
    route.write(host)
os.replace(route.name, folder / "telegram.worker")
print("Signed getMe passed. Worker route enabled.")
