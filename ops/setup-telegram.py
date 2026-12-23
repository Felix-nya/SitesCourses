"""Run interactively as deploy, outside the web root."""
import getpass
import json
import os
from pathlib import Path
import re
import secrets
import sys
import time
from http.client import HTTPSConnection
import socket

class Telegram(HTTPSConnection):
    def connect(self):
        try:
            sock = socket.create_connection(("127.0.0.1",19443), timeout=self.timeout)
        except ConnectionRefusedError:
            return super().connect()
        self.sock = self._context.wrap_socket(sock, server_hostname=self.host)

def setup():
    if not sys.stdin.isatty():
        sys.exit("Use an interactive SSH terminal.")
    token = getpass.getpass("BotFather token (hidden): ").strip()
    if not re.fullmatch(r"[0-9]+:[A-Za-z0-9_-]+", token):
        sys.exit("Invalid token format.")

    def api(method, **params):
        client = Telegram("api.telegram.org", timeout=30)
        try:
            client.request("POST", f"/bot{token}/{method}", json.dumps(params),
                           {"Content-Type": "application/json"})
            body = json.load(client.getresponse())
            if not body["ok"]:
                raise ValueError()
            return body["result"]
        finally:
            client.close()

    name = api("getMe")["username"]
    if api("getWebhookInfo").get("url"):
        sys.exit("This bot already has a webhook. Use a dedicated bot.")
    challenge = "/start " + secrets.token_hex(12)
    print(f"Send this exact command in your PRIVATE chat with @{name} within 3 minutes:\n{challenge}")
    deadline = time.monotonic() + 180
    offset = 0
    while time.monotonic() < deadline:
        for update in api("getUpdates", offset=offset, timeout=15):
            offset = update["update_id"] + 1
            msg = update.get("message", {})
            chat = msg.get("chat", {})
            if (chat.get("type") == "private" and msg.get("text") == challenge and
                    msg.get("from", {}).get("id") == chat["id"]):
                folder = Path.home() / ".local/share/zilecode"
                folder.mkdir(parents=True, mode=0o700, exist_ok=True)
                os.umask(0o077)
                tmp = folder / secrets.token_hex(16)
                with tmp.open("x") as f:
                    json.dump(dict(token=token, chat_id=chat["id"]), f)
                tmp.replace(folder / "telegram.json")
                print("Connected. Pending notifications will now be delivered.")
                return
    sys.exit("Timeout. Run setup again.")

if __name__ == "__main__":
    try:
        setup()
    except Exception:
        sys.exit("Setup failed. Check your token and Telegram connectivity. Do not share the token.")
