#!/usr/bin/env python3
"""Upload finished episodes to YouTube. Free replacement for the Zapier step; needs only Python.

  python tools/upload.py              upload every episode that has publish.json but no result.json
  python tools/upload.py --dry-run    sign in and run every check, upload nothing

GitHub runs this (.github/workflows/upload.yml). The login comes from one secret, YT_KEYS, made by tools/login.py
(or from three: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN).

It refuses to upload when: the login belongs to another channel, a video with the same title is already
there, the MP4 is not the one that was checked, or the video would go public before auto_public_from.
"""
import argparse, datetime as dt, hashlib, json, os, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(os.environ.get("REPO_DIR", Path(__file__).resolve().parent.parent))
API = os.environ.get("YT_API", "https://www.googleapis.com")
TOKEN_URL = os.environ.get("YT_TOKEN_URL", "https://oauth2.googleapis.com/token")
VIDEO_HOST = os.environ.get("VIDEO_HOST", "https://raw.githubusercontent.com/")
CHUNK = int(os.environ.get("YT_CHUNK", 8 * 1024 * 1024))      # must be a multiple of 256 KB
WAIT = float(os.environ.get("YT_WAIT", 2))                    # seconds before the first retry, then doubled
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))


class Stop(Exception):
    """A reason not to upload, in words the owner can act on."""


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):                           # YouTube answers 308 for "send more", which is not a redirect
        return None


opener = urllib.request.build_opener(NoRedirect)


def http(method, url, headers=None, body=None):
    """(status, headers, body bytes). Error statuses are returned, not raised; a lost connection is status 0."""
    try:
        with opener.open(urllib.request.Request(url, data=body, headers=headers or {}, method=method), timeout=300) as r:
            return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read()
    except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
        return 0, {}, str(e).encode()


def why(body):
    try:
        e = json.loads(body)
        e = e.get("error", e)
        return e if isinstance(e, str) else e.get("message", str(e))
    except ValueError:
        return body.decode("utf-8", "replace")[:300]


def keys():
    names = ("client_id", "client_secret", "refresh_token")
    k = {n: os.environ.get("YT_" + n.upper(), "").strip() for n in names}
    one = os.environ.get("YT_KEYS", "").strip()
    if not all(k.values()):
        if not one:
            raise Stop("the YouTube keys are not in GitHub yet. Run tools/login.py (see tools/README.md)")
        try:
            d = json.loads(one)
            k = {n: d[n] for n in names}
        except (ValueError, KeyError, TypeError):
            raise Stop("the YouTube secret in GitHub does not hold the keys. Run tools/login.py again and paste what it copies") from None
    if os.environ.get("GITHUB_ACTIONS"):
        for v in k.values():
            print(f"::add-mask::{v}")                         # GitHub then hides the value in every log line
    return k


def sign_in():
    form = {**keys(), "grant_type": "refresh_token"}
    st, _, b = http("POST", TOKEN_URL, {"Content-Type": "application/x-www-form-urlencoded"}, urllib.parse.urlencode(form).encode())
    if st != 200:
        raise Stop(f"Google sign-in failed ({st}: {why(b)}). Run tools/login.py again and paste the new keys")
    return {"Authorization": "Bearer " + json.loads(b)["access_token"]}


def get(auth, path, **q):
    for i in range(4):
        st, _, b = http("GET", f"{API}/youtube/v3/{path}?{urllib.parse.urlencode(q)}", auth)
        if st == 200:
            return json.loads(b)
        if st not in (0, 429, 500, 502, 503, 504):
            break
        time.sleep(WAIT * 2 ** i)
    raise Stop(f"YouTube did not answer '{path}' ({st}: {why(b)}). Nothing was uploaded")


def recent_uploads(auth, want):
    """Checks the login is for the right channel; returns {title: video id} for its last 200 uploads, private ones included."""
    items = get(auth, "channels", part="id,contentDetails", mine="true").get("items", [])
    ids = [c["id"] for c in items]
    if want not in ids:
        raise Stop(f"this login is for channel {ids or 'none'}, not {want}. Run tools/login.py again and pick the right channel")
    lst = items[ids.index(want)]["contentDetails"]["relatedPlaylists"]["uploads"]
    seen, page = {}, {}
    for _ in range(4):
        r = get(auth, "playlistItems", part="snippet", playlistId=lst, maxResults=50, **page)
        for i in r.get("items", []):
            seen.setdefault(i["snippet"]["title"].strip(), i["snippet"]["resourceId"]["videoId"])
        if not r.get("nextPageToken"):
            break
        page = {"pageToken": r["nextPageToken"]}
    return seen


def ours(seen):
    """Which episodes of this repo are already on the channel (only our own titles: logs of a public repo are public)."""
    old = ROOT / "tools/old_titles.json"                      # titles an episode was uploaded or prepared under before
    old = json.loads(old.read_text("utf-8")) if old.exists() else {}
    out = {}
    for f in sorted(ROOT.glob("episodes/*/episode.json")):
        for t in [json.loads(f.read_text("utf-8")).get("title", ""), *old.get(f.parent.name, [])]:
            if t.strip() in seen:
                out[f.parent.name] = f"https://youtu.be/{seen[t.strip()]}"; break
    return out


def privacy(asked, public_from, today=None):
    """Public only when asked for and the owner's date has come."""
    today = today or dt.datetime.now(IST).date()
    if asked not in ("private", "unlisted", "public"):
        raise Stop(f"privacy_status '{asked}' is not private, unlisted or public")
    if asked != "private" and (not public_from or today < dt.date.fromisoformat(public_from)):
        raise Stop(f"asked for {asked}, but channel.json keeps uploads private (auto_public_from: {public_from})")
    return asked


def fetch(req, to):
    if not req["video_url"].startswith(VIDEO_HOST):
        raise Stop(f"video_url must start with {VIDEO_HOST}")
    st, _, b = http("GET", req["video_url"])
    if st != 200:
        raise Stop(f"could not fetch the MP4 ({st})")
    if hashlib.sha256(b).hexdigest() != req["sha256"]:
        raise Stop("the MP4 at video_url is not the file that was checked (sha256 differs)")
    to.write_bytes(b)


def send(auth, req, priv, mp4):
    """Resumable upload: after a dropped connection it asks how much arrived and carries on, so one video is made."""
    size = mp4.stat().st_size
    meta = {"snippet": {"title": req["title"], "description": req["description"], "tags": req.get("tags", []), "categoryId": str(req.get("category_id", "27")),
                        "defaultLanguage": req.get("default_language", "hi"), "defaultAudioLanguage": req.get("default_audio_language", "hi")},
            "status": {"privacyStatus": priv, "selfDeclaredMadeForKids": bool(req.get("made_for_kids", False))}}
    q = urllib.parse.urlencode({"uploadType": "resumable", "part": "snippet,status", "notifySubscribers": "true" if priv == "public" else "false"})
    hd = {**auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": str(size), "X-Upload-Content-Type": "video/mp4"}
    for i in range(5):                                        # opening a session makes no video, so it is safe to repeat
        st, h, b = http("POST", f"{API}/upload/youtube/v3/videos?{q}", hd, json.dumps(meta).encode())
        if st not in (0, 429, 500, 502, 503, 504):
            break
        time.sleep(WAIT * 2 ** i)
    if st != 200 or not h.get("Location"):
        raise Stop(f"YouTube refused the upload ({st}: {why(b)}). Nothing was uploaded")
    url, pos, tries = h["Location"], 0, 0
    with open(mp4, "rb") as f:
        while True:
            f.seek(pos)
            part = f.read(CHUNK)
            rng = f"bytes {pos}-{pos + len(part) - 1}/{size}" if part else f"bytes */{size}"
            st, h, b = http("PUT", url, {**auth, "Content-Type": "video/mp4", "Content-Range": rng}, part)
            if st in (0, 429, 500, 502, 503, 504):
                if tries >= 8:
                    raise Stop(f"the connection kept failing ({st}: {why(b)}). Look in YouTube Studio before trying again")
                time.sleep(WAIT * 2 ** min(tries, 5)); tries += 1
                st, h, b = http("PUT", url, {**auth, "Content-Range": f"bytes */{size}"}, b"")   # how much arrived?
            if st in (200, 201):
                return json.loads(b)
            if st == 308:
                new = int(h["Range"].rsplit("-", 1)[1]) + 1 if h.get("Range") else 0
                tries = 0 if new > pos else tries + 1
                if tries > 8:
                    raise Stop("YouTube stopped accepting the file. Look in YouTube Studio before trying again")
                pos = new
            elif st not in (0, 429, 500, 502, 503, 504):
                raise Stop(f"YouTube stopped the upload ({st}: {why(b)}). Look in YouTube Studio before trying again")


def publish(folder, auth, ch, seen, there, dry):
    req = json.loads((folder / "publish.json").read_text("utf-8"))
    miss = [k for k in ("title", "description", "video_url", "sha256", "privacy_status") if not req.get(k)]
    if miss:
        raise Stop(f"publish.json has no {', '.join(miss)}")
    title = req["title"].strip()
    if len(title) > 100:
        raise Stop("title is over 100 characters")
    if title in seen:
        raise Stop(f"a video with this title is already on the channel: https://youtu.be/{seen[title]}. Not uploaded again")
    priv = privacy(req["privacy_status"], ch.get("auto_public_from"))
    with tempfile.TemporaryDirectory() as d:
        mp4 = Path(d) / "video.mp4"
        fetch(req, mp4)
        if dry:
            return print(f"  {folder.name}: every check passed, would upload as {priv}")
        v = send(auth, req, priv, mp4)
    seen[title] = v["id"]
    res = {"video_id": v["id"], "link": f"https://youtu.be/{v['id']}", "title": v["snippet"]["title"], "channel_id": v["snippet"]["channelId"],
           "privacy_status": v["status"]["privacyStatus"], "uploaded_at": dt.datetime.now(IST).isoformat(timespec="seconds")}
    res["already_on_channel"] = there
    res["ok"] = res["channel_id"] == ch["channel_id"] and res["privacy_status"] == priv
    (folder / "result.json").write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", "utf-8")
    (folder / "upload_error.json").unlink(missing_ok=True)
    print(f"  {folder.name}: {res['link']} ({res['privacy_status']})")
    if not res["ok"]:
        raise Stop(f"uploaded, but as {res['privacy_status']} on channel {res['channel_id']}. Check {res['link']}")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--dry-run", action="store_true"); dry = ap.parse_args().dry_run
    todo = [p.parent for p in sorted(ROOT.glob("episodes/*/publish.json")) if not (p.parent / "result.json").exists()]
    if not todo and not dry:
        print("nothing to upload"); return 0
    ch = json.loads((ROOT / "channel.json").read_text("utf-8"))
    bad, there = 0, None
    try:
        auth = sign_in(); seen = recent_uploads(auth, ch["channel_id"]); there = ours(seen)
        print(f"  signed in to {ch['channel']}, {len(seen)} recent uploads found; our episodes among them: {there or 'none'}")
    except Stop as e:
        auth, first = None, e
    for f in todo:
        try:
            if auth is None:
                raise first
            publish(f, auth, ch, seen, there, dry)
        except Stop as e:
            bad += 1; print(f"  {f.name}: STOPPED. {e}")
            if not dry:
                (f / "upload_error.json").write_text(json.dumps({"error": str(e), "already_on_channel": there, "at": dt.datetime.now(IST).isoformat(timespec="seconds")}, ensure_ascii=False, indent=1) + "\n", "utf-8")
    if auth is None and not todo:
        bad = 1; print(f"  STOPPED. {first}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
