#!/usr/bin/env python3
"""One-time YouTube setup. Run it on your own computer:  python login.py

It opens each page for you, waits while you click, checks that the login really is for your channel, and
helps you save the three keys as GitHub secrets. The keys are never shown on screen or sent anywhere else.
(python login.py path/to/client_secret.json uses that file instead of looking in Downloads.)
"""
import base64, hashlib, http.server, json, secrets, shutil, subprocess, sys, time, urllib.error, urllib.parse, urllib.request, webbrowser
from pathlib import Path

REPO, CHANNEL = "ABHI9960DEO/youtube-repo", "UC4D-xjWqUx67m02ieP_cn3g"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
CONSOLE, DOWNLOADS = "https://console.cloud.google.com", Path.home() / "Downloads"


def step(n, title):
    print(f"\n--- Step {n} of 4: {title} ---")


def show(url):
    print(f"Opening your browser. If nothing opens, paste this link into it:\n{url}")
    webbrowser.open(url)


def read_client(f):
    try:
        d = json.loads(Path(f).read_text("utf-8"))
    except (OSError, ValueError):
        return None
    if "web" in d:
        raise SystemExit(f"{f} is for a web app. Make one of type Desktop app, delete this file and run me again.")
    return d.get("installed")


def find_client():
    """The newest client_secret*.json in Downloads; waits for it if it is not there yet."""
    told = False
    while True:
        for f in sorted(DOWNLOADS.glob("client_secret*.json"), key=lambda f: -f.stat().st_mtime):
            c = read_client(f)
            if c:
                return c, f
        if not told:
            show(CONSOLE + "/auth/overview/personal")
            print("There: check it is the Google account that owns the channel. Choose 'Desktop app', accept the terms,\n"
                  f"press Continue, then 'Download JSON'. I am watching {DOWNLOADS} and go on by myself.")
            told = True
        time.sleep(2)


def ask_google(c):
    """Opens the Google login and returns the tokens."""
    state, verifier, got = secrets.token_urlsafe(24), secrets.token_urlsafe(64), {}
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()

    class Reply(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
            if q.get("state") == state:
                got.update(q)
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers()
            self.wfile.write(b"<h2>Done. Close this tab and go back to the black window.</h2>")

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", 0), Reply)
    back = f"http://127.0.0.1:{srv.server_port}"
    show("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": c["client_id"], "redirect_uri": back, "response_type": "code", "scope": SCOPES, "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256", "access_type": "offline", "prompt": "consent select_account"}))
    while not got:
        srv.handle_request()
    srv.server_close()
    if "code" not in got:
        raise SystemExit(f"Login was not completed: {got.get('error')}")
    form = {"client_id": c["client_id"], "client_secret": c["client_secret"], "code": got["code"], "code_verifier": verifier,
            "redirect_uri": back, "grant_type": "authorization_code"}
    try:
        r = json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", urllib.parse.urlencode(form).encode()))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Google refused the login: {e.read().decode()}")
    if not set(SCOPES.split()) <= set(r.get("scope", "").split()) or not r.get("refresh_token"):
        raise SystemExit("Both YouTube boxes must be ticked on the Google page. Run me again and tick them.")
    return r


def check_channel(token):
    """Stops here, not days later, if the API is off or it is another channel."""
    req = urllib.request.Request("https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true", headers={"Authorization": "Bearer " + token})
    while True:
        try:
            items = json.load(urllib.request.urlopen(req)).get("items", [])
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()
            if e.code != 403 or ("has not been used" not in msg and "disabled" not in msg):
                raise SystemExit(f"YouTube refused: {msg}")
            input("The YouTube API is not switched on yet. Press Enable on that page, wait a minute, then press Enter here: ")
    if CHANNEL not in [i["id"] for i in items]:
        raise SystemExit(f"This login is for {[i['snippet']['title'] for i in items] or 'an account with no channel'}, not your channel. Run me again and pick the other account.")
    print(f"Right channel: {items[0]['snippet']['title']}")


def copy(text):
    for cmd in (["clip"], ["pbcopy"], ["wl-copy"], ["xclip", "-selection", "clipboard"]):
        if shutil.which(cmd[0]):
            subprocess.run(cmd, input=text.encode(), check=True)
            return
    raise SystemExit("I could not find a way to copy to the clipboard on this computer.")


def save(keys):
    if shutil.which("gh") and subprocess.run(["gh", "auth", "status"], capture_output=True).returncode == 0:
        if all(subprocess.run(["gh", "secret", "set", k, "-R", REPO], input=v.encode(), capture_output=True).returncode == 0 for k, v in keys.items()):
            return print("Saved all three with the GitHub app on this computer.")
    print("Each key is copied for you; you only paste it. Do this three times:")
    for i, (k, v) in enumerate(keys.items(), 1):
        copy(v)
        show(f"https://github.com/{REPO}/settings/secrets/actions/new")
        print(f"\n  {i} of 3   Name:   {k}      (type it exactly)\n           Secret: press Ctrl+V   (Cmd+V on a Mac)\n           then 'Add secret'")
        input("  Done? Press Enter here: ")
    copy(" ")


def main():
    step(1, "make the Google login")
    if len(sys.argv) > 1:
        f = Path(sys.argv[1]); c = read_client(f)
        if not c:
            raise SystemExit(f"{f} is not a client_secret file from Google.")
    else:
        c, f = find_client()
    print(f"Found {f.name}")
    step(2, "switch on YouTube")
    show(f"{CONSOLE}/apis/library/youtube.googleapis.com?" + urllib.parse.urlencode({"project": c.get("project_id", "")}))
    input("Press Enable there (skip if it says Manage), then press Enter here: ")
    step(3, "log in")
    print("Pick the same Google account and tick BOTH YouTube boxes.")
    r = ask_google(c); check_channel(r["access_token"])
    step(4, "save the keys in GitHub")
    save({"YT_CLIENT_ID": c["client_id"], "YT_CLIENT_SECRET": c["client_secret"], "YT_REFRESH_TOKEN": r["refresh_token"]})
    if input(f"\nDelete {f.name} now? It holds a key and is not needed any more (y/n): ").strip().lower() == "y":
        f.unlink(); print("Deleted.")
    print("\nAll set. Go back to Claude and say: keys are saved")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit("\nStopped. Nothing is broken; run me again any time.")
