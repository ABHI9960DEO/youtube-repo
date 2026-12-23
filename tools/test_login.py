"""Runs login.py against a pretend Google and GitHub. No internet, no real keys: python tools/test_login.py"""
import base64, builtins, contextlib, hashlib, io, json, sys, tempfile, threading, unittest, urllib.error, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import login
real = login.urllib.request.urlopen
GOOD = {"installed": {"client_id": "CID", "client_secret": "CSECRET", "project_id": "personal-mode-app"}}


class Login(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); d = Path(self.tmp.name); self.json = d / "client_secret_1.json"
        self.opened, self.copied, self.asked = [], [], []
        self.reply, self.scope, self.channel, self.api_off, self.late = {"code": "CODE"}, login.SCOPES, login.CHANNEL, 0, False
        login.DOWNLOADS = d; login.webbrowser.open = self.browser; login.urllib.request.urlopen = self.net
        login.copy = self.copied.append; login.shutil.which = lambda n: None
        login.time.sleep = lambda s: self.json.write_text(json.dumps(GOOD)) if self.late else None
        builtins.input = lambda p="": (self.asked.append(p), "y")[1]

    def tearDown(self):
        self.tmp.cleanup(); login.urllib.request.urlopen = real

    def browser(self, url):
        self.opened.append(url)
        if "accounts.google.com" in url:
            self.q = q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query))
            def go():
                real(q["redirect_uri"] + "/favicon.ico").read()
                real(q["redirect_uri"] + "/?" + urllib.parse.urlencode({"state": q["state"], **self.reply})).read()
            threading.Thread(target=go, daemon=True).start()

    def net(self, req, data=None):
        if data:
            f = dict(urllib.parse.parse_qsl(data.decode()))
            assert base64.urlsafe_b64encode(hashlib.sha256(f["code_verifier"].encode()).digest()).rstrip(b"=").decode() == self.q["code_challenge"]
            return io.BytesIO(json.dumps({"refresh_token": "RTOKEN", "access_token": "AT", "scope": self.scope}).encode())
        if self.api_off:
            self.api_off -= 1
            raise urllib.error.HTTPError("", 403, "", {}, io.BytesIO(b"YouTube Data API v3 has not been used in project 1 before or it is disabled."))
        return io.BytesIO(json.dumps({"items": [{"id": self.channel, "snippet": {"title": "Vigyaan"}}]}).encode())

    def run_it(self):
        sys.argv = ["login.py"]; out = io.StringIO()
        with contextlib.redirect_stdout(out):
            try:
                login.main(); end = "ok"
            except SystemExit as e:
                end = str(e)
        for k in ("CSECRET", "RTOKEN"):
            self.assertNotIn(k, out.getvalue() + end)             # keys are never shown
        return end

    def test_all_steps(self):
        self.json.write_text(json.dumps(GOOD))
        self.assertEqual(self.run_it(), "ok"); self.assertEqual(self.copied[1:], [" "]); self.assertFalse(self.json.exists())
        self.assertEqual(json.loads(self.copied[0]), {"client_id": "CID", "client_secret": "CSECRET", "refresh_token": "RTOKEN"})

    def test_waits_for_the_download(self):
        self.late = True; self.assertEqual(self.run_it(), "ok"); self.assertIn("auth/overview/personal", self.opened[0])

    def test_api_switched_on_late(self):
        self.json.write_text(json.dumps(GOOD)); self.api_off = 2
        self.assertEqual(self.run_it(), "ok"); self.assertEqual(sum("not switched on" in a for a in self.asked), 2)
        self.assertIn("project=personal-mode-app", self.opened[1])

    def test_stops_with_a_reason(self):
        self.json.write_text(json.dumps(GOOD))
        for change, says in ((dict(channel="UCother"), "not your channel"), (dict(scope=login.SCOPES.split()[0]), "Both YouTube boxes"), (dict(reply={"error": "access_denied"}), "access_denied")):
            keep = {k: getattr(self, k) for k in change}
            for k, v in change.items(): setattr(self, k, v)
            self.assertIn(says, self.run_it()); self.assertEqual(self.copied, []); self.assertTrue(self.json.exists())
            for k, v in keep.items(): setattr(self, k, v)

    def test_wrong_kind_of_client(self):
        self.json.write_text(json.dumps({"web": {}})); self.assertIn("Desktop app", self.run_it())


if __name__ == "__main__":
    unittest.main()
