#!/usr/bin/env python3
"""One-time YouTube login. Run it on your own computer: python login.py path/to/client_secret.json

Your browser opens, you choose the channel, and the three values for GitHub secrets are printed here.
They are keys to your channel: paste them only into GitHub secrets, never into a chat, an email or a file in the repo.
"""
import base64, hashlib, http.server, json, secrets, sys, urllib.error, urllib.parse, urllib.request, webbrowser

SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Use: python login.py path/to/client_secret.json")
    d = json.load(open(sys.argv[1], encoding="utf-8"))
    if "installed" not in d:
        raise SystemExit("This is not a 'Desktop app' client. In Google Cloud make an OAuth client of type Desktop app and download its JSON.")
    c = d["installed"]
    state, verifier = secrets.token_urlsafe(24), secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    got = {}

    class Reply(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
            if q.get("state") == state:
                got.update(q)
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers()
            self.wfile.write(b"<h2>Done. You can close this tab and go back to the terminal.</h2>")

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", 0), Reply)
    back = f"http://127.0.0.1:{srv.server_port}"
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": c["client_id"], "redirect_uri": back, "response_type": "code", "scope": SCOPES, "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256", "access_type": "offline", "prompt": "consent select_account"})
    print("Opening your browser. If it does not open, paste this link into it:\n\n" + url + "\n")
    webbrowser.open(url)
    while not got:
        srv.handle_request()
    if "code" not in got:
        raise SystemExit(f"Login was not completed: {got.get('error')}")
    form = {"client_id": c["client_id"], "client_secret": c["client_secret"], "code": got["code"], "code_verifier": verifier,
            "redirect_uri": back, "grant_type": "authorization_code"}
    try:
        r = json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", urllib.parse.urlencode(form).encode()))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Google refused the login: {e.read().decode()}")
    if not set(SCOPES.split()) <= set(r.get("scope", "").split()):
        raise SystemExit("Both YouTube boxes must be ticked on the Google page. Run this again and tick them.")
    print("Add these three in GitHub: your repo > Settings > Secrets and variables > Actions > New repository secret\n")
    for k, v in (("YT_CLIENT_ID", c["client_id"]), ("YT_CLIENT_SECRET", c["client_secret"]), ("YT_REFRESH_TOKEN", r["refresh_token"])):
        print(f"{k}\n{v}\n")


if __name__ == "__main__":
    main()
