#!/usr/bin/env python3
"""Hand a finished episode to the uploader:  python tools/publish.py episodes/NAME [--public]

Puts the MP4 on the 'outbox' branch (replacing the last one), checks the link serves the same file, and
writes episodes/NAME/publish.json. Commit and push that file to main: GitHub then does the upload.
"""
import argparse, hashlib, json, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def git(*a, **k):
    return subprocess.run(["git", "-C", str(ROOT), *a], check=True, capture_output=True, text=True, **k).stdout.strip()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("folder", type=Path); ap.add_argument("--public", action="store_true"); a = ap.parse_args()
    folder = a.folder.resolve(); up = json.loads((folder / "out/upload.json").read_text("utf-8")); mp4 = folder / "out" / up["file"]
    if (folder / "result.json").exists():
        sys.exit("this episode already has a result.json, so it was uploaded before")
    repo = git("remote", "get-url", "origin").removesuffix(".git").split("github.com")[-1].strip("/:")
    data = mp4.read_bytes()
    blob = git("hash-object", "-w", str(mp4)); tree = git("mktree", input=f"100644 blob {blob}\tvideo.mp4\n")
    sha = git("commit-tree", tree, "-m", f"{folder.name} video for upload"); git("push", "--force", "origin", f"{sha}:refs/heads/outbox")
    url = f"https://raw.githubusercontent.com/{repo}/{sha}/video.mp4"
    for i in range(5):
        try:
            if urllib.request.urlopen(url, timeout=120).read() == data:
                break
        except OSError:
            pass
        time.sleep(3)
    else:
        sys.exit(f"{url} does not serve the same file; nothing was published")
    keep = {k: up[k] for k in ("title", "description", "tags", "made_for_kids", "default_language")}
    (folder / "publish.json").write_text(json.dumps({**keep, "default_audio_language": "hi", "category_id": "27", "privacy_status": "public" if a.public else "private",
                                                     "video_url": url, "sha256": hashlib.sha256(data).hexdigest()}, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"ready: commit and push {folder.relative_to(ROOT)}/publish.json")


if __name__ == "__main__":
    main()
