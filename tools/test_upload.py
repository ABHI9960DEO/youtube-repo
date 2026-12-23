"""Runs upload.py against a pretend YouTube on this computer. No internet, no login: python tools/test_upload.py"""
import datetime as dt, hashlib, http.server, importlib, json, os, sys, tempfile, threading, unittest, urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
MP4 = bytes(range(256)) * 4096                                  # 1 MB, sent in four pieces
CH = "UCmine"


class Fake(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def reply(self, code, obj=None, **head):
        b = b"" if obj is None else obj if isinstance(obj, bytes) else json.dumps(obj).encode()
        self.send_response(code)
        for k, v in head.items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

    def body(self):
        return self.rfile.read(int(self.headers.get("Content-Length", 0)))

    def do_GET(self):
        s, u = self.server.s, urllib.parse.urlparse(self.path)
        if u.path == "/video.mp4":
            return self.reply(200, s["file"])
        if u.path.endswith("/channels"):
            return self.reply(200, {"items": [{"id": s["channel"], "contentDetails": {"relatedPlaylists": {"uploads": "UU"}}}]})
        if u.path.endswith("/playlistItems"):
            return self.reply(200, {"items": [{"snippet": {"title": v["snippet"]["title"], "resourceId": {"videoId": v["id"]}}} for v in s["videos"]]})

    def do_POST(self):
        s, b = self.server.s, self.body()
        if self.path == "/token":
            return self.reply(200, {"access_token": "t"}) if b"good" in b else self.reply(400, {"error": "invalid_grant"})
        s["sessions"] += 1
        if s["fail_open"]:
            s["fail_open"] -= 1; return self.reply(429, {"error": {"message": "Too Many Requests"}})
        s["meta"], s["query"], s["got"] = json.loads(b), self.path, b""
        self.reply(200, {}, Location=f"http://127.0.0.1:{self.server.server_port}/session")

    def do_PUT(self):
        s, b, r = self.server.s, self.body(), self.headers["Content-Range"].split()[1]
        size = int(r.split("/")[1])
        if not r.startswith("*"):
            assert int(r.split("-")[0]) == len(s["got"]), "bytes skipped or repeated"
            s["puts"] += 1
            if s["puts"] == s["break_at"]:                       # half of this piece arrives, then the server falls over
                s["got"] += b[:256 * 1024 // 2]; return self.reply(503)
            s["got"] += b
            if len(s["got"]) == size:
                s["videos"].append({"id": f"vid{len(s['videos'])}", "snippet": {"title": s["meta"]["snippet"]["title"], "channelId": s["channel"]},
                                    "status": {"privacyStatus": s["force_privacy"] or s["meta"]["status"]["privacyStatus"]}})
                if s["lose_answer"]:                             # the video is made, but we never hear about it
                    s["lose_answer"] = False; return self.reply(503)
        if len(s["got"]) == size:
            return self.reply(200, s["videos"][-1])
        self.reply(308, None, **({"Range": f"bytes=0-{len(s['got']) - 1}"} if s["got"] else {}))

    def log_message(self, *a):
        pass


class Upload(unittest.TestCase):
    def setUp(self):
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Fake)
        self.s = self.srv.s = dict(file=MP4, channel=CH, videos=[], sessions=0, puts=0, got=b"", fail_open=0, break_at=0, lose_answer=False, force_privacy=None)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{self.srv.server_port}"
        self.tmp = tempfile.TemporaryDirectory(); self.root = Path(self.tmp.name)
        os.environ.update(REPO_DIR=str(self.root), YT_API=base, YT_TOKEN_URL=base + "/token", VIDEO_HOST=base, YT_CHUNK=str(256 * 1024), YT_WAIT="0",
                          YT_CLIENT_ID="i", YT_CLIENT_SECRET="s", YT_REFRESH_TOKEN="good", YT_KEYS="")
        (self.root / "channel.json").write_text(json.dumps({"channel": "@me", "channel_id": CH, "auto_public_from": "2999-01-01"}))
        self.ep = self.root / "episodes/matka"; self.ep.mkdir(parents=True)
        self.req = dict(title="Matka 🏺", description="हिंदी", tags=["a"], video_url=base + "/video.mp4", sha256=hashlib.sha256(MP4).hexdigest(), privacy_status="private")

    def tearDown(self):
        self.srv.shutdown(); self.srv.server_close(); self.tmp.cleanup()

    def run_it(self, *args, **change):
        (self.ep / "publish.json").write_text(json.dumps({**self.req, **change}), "utf-8")
        import upload
        importlib.reload(upload); sys.argv = ["upload.py", *args]
        code = upload.main()
        rd = lambda n: json.loads((self.ep / n).read_text("utf-8")) if (self.ep / n).exists() else None
        return code, rd("result.json"), (rd("upload_error.json") or {}).get("error", "")

    def test_normal_upload(self):
        code, res, _ = self.run_it()
        self.assertEqual((code, res["ok"], res["privacy_status"], res["video_id"]), (0, True, "private", "vid0"))
        self.assertEqual(self.s["got"], MP4); self.assertIn("notifySubscribers=false", self.s["query"])
        self.assertEqual(self.s["meta"]["snippet"]["title"], "Matka 🏺"); self.assertFalse(self.s["meta"]["status"]["selfDeclaredMadeForKids"])
        self.run_it(); self.assertEqual(len(self.s["videos"]), 1)          # a second run does nothing

    def test_429_at_the_start_is_retried(self):
        self.s["fail_open"] = 2
        self.assertEqual(self.run_it()[0], 0); self.assertEqual((self.s["sessions"], len(self.s["videos"])), (3, 1))

    def test_dropped_connection_resumes(self):
        self.s["break_at"] = 2
        self.assertEqual(self.run_it()[0], 0); self.assertEqual((self.s["got"] == MP4, len(self.s["videos"])), (True, 1))

    def test_lost_answer_does_not_post_twice(self):
        self.s["lose_answer"] = True
        code, res, _ = self.run_it()
        self.assertEqual((code, res["video_id"], len(self.s["videos"])), (0, "vid0", 1))

    def test_same_title_already_there(self):
        self.s["videos"] = [{"id": "old", "snippet": {"title": "Matka 🏺", "channelId": CH}}]
        code, res, err = self.run_it()
        self.assertEqual((code, res, self.s["sessions"]), (1, None, 0)); self.assertIn("youtu.be/old", err)

    def test_says_which_episodes_are_there(self):
        for n, t in (("old-one", "Cooker"), ("new-one", "Not there")):
            d = self.root / "episodes" / n; d.mkdir(); (d / "episode.json").write_text(json.dumps({"title": t}))
        self.s["videos"] = [{"id": "abc", "snippet": {"title": "Cooker", "channelId": CH}}]
        (self.root / "tools").mkdir(); (self.root / "tools/old_titles.json").write_text(json.dumps({"new-one": ["Earlier name"]}))
        self.s["videos"].append({"id": "xyz", "snippet": {"title": "Earlier name", "channelId": CH}})
        self.assertEqual(self.run_it()[1]["already_on_channel"], {"new-one": "https://youtu.be/xyz", "old-one": "https://youtu.be/abc"})

    def test_wrong_channel(self):
        self.s["channel"] = "UCother"
        code, _, err = self.run_it(); self.assertEqual((code, self.s["sessions"]), (1, 0)); self.assertIn("not UCmine", err)

    def test_wrong_file(self):
        self.s["file"] = b"something else"
        code, _, err = self.run_it(); self.assertEqual((code, self.s["sessions"]), (1, 0)); self.assertIn("sha256", err)

    def test_never_public_too_early(self):
        code, _, err = self.run_it(privacy_status="public"); self.assertEqual((code, self.s["sessions"]), (1, 0)); self.assertIn("2999", err)

    def test_public_from_the_date(self):
        import upload
        d = dt.date
        self.assertEqual(upload.privacy("public", "2027-01-06", d(2027, 1, 6)), "public")
        for day, frm in ((d(2027, 1, 5), "2027-01-06"), (d(2030, 1, 1), None)):
            self.assertRaises(upload.Stop, upload.privacy, "public", frm, day)

    def test_youtube_changed_the_privacy(self):
        self.s["force_privacy"] = "public"
        code, res, _ = self.run_it(); self.assertEqual((code, res["ok"]), (1, False))

    def test_expired_login(self):
        os.environ["YT_REFRESH_TOKEN"] = "old"
        code, _, err = self.run_it(); self.assertEqual((code, self.s["sessions"]), (1, 0)); self.assertIn("login.py", err); self.assertNotIn("old", err)

    def test_one_secret_with_all_keys(self):
        for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"): os.environ[k] = ""
        code, _, err = self.run_it(); self.assertEqual(code, 1); self.assertIn("not in GitHub yet", err)
        os.environ["YT_KEYS"] = "only-the-client-id.apps.googleusercontent.com"
        code, _, err = self.run_it(); self.assertEqual((code, self.s["sessions"]), (1, 0)); self.assertIn("does not hold", err); self.assertNotIn("only-the", err)
        os.environ["YT_KEYS"] = json.dumps(dict(client_id="i", client_secret="s", refresh_token="good")) + "\n"
        self.assertEqual(self.run_it()[0], 0); self.assertEqual(len(self.s["videos"]), 1)

    def test_dry_run_uploads_nothing(self):
        code, res, _ = self.run_it("--dry-run"); self.assertEqual((code, res, self.s["sessions"]), (0, None, 0))


if __name__ == "__main__":
    unittest.main()
