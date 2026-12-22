#!/usr/bin/env python3
"""Turn an episode folder (episode.json + scenes.js) into a finished video.

  python make.py episodes/NAME --stills    voice + contact sheet only (fast; look at this first)
  python make.py episodes/NAME             full video, cover, upload details and checks
"""
import argparse, base64, json, re, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from engine import sound, voice  # noqa: E402

FPS = 30
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "60"]
# uploaders often stop at 100 MB, so long videos get a bitrate ceiling
QUALITY = {"short": ["-crf", "20", "-maxrate", "9M", "-bufsize", "18M"], "long": ["-crf", "22", "-maxrate", "2200k", "-bufsize", "6M"]}


def ff(*a, **k):
    return subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True, **k)


def load(folder):
    ep = json.loads((folder / "episode.json").read_text("utf-8"))
    errs = [f"missing '{k}'" for k in ("slug", "title", "description", "tags", "lines", "sources") if not ep.get(k)]
    if len(ep.get("title", "")) > 100:
        errs.append("title is over 100 characters")
    ids = [l["id"] for l in ep.get("lines", [])]
    errs += [f"line id '{i}' used twice" for i in {i for i in ids if ids.count(i) > 1}]
    seen = []
    for l in ep.get("lines", []):
        if l["scene"] in seen and seen[-1] != l["scene"]:
            errs.append(f"scene '{l['scene']}' comes back later; give it a new name")
        seen.append(l["scene"])
        if re.search(r"[A-Za-z0-9]", l["say"]) and ep.get("lang", "hi") == "hi":
            errs.append(f"line '{l['id']}': write 'say' fully in Devanagari (numbers and English words too)")
        if len(l["say"].split()) != len(l["cap"].split()):
            errs.append(f"line '{l['id']}': say has {len(l['say'].split())} words and cap has {len(l['cap'].split())}; join with _ in say, e.g. एक_सौ_बीस for 120")
    if errs:
        raise SystemExit("episode.json problems:\n  - " + "\n  - ".join(errs))
    return ep


def load_rig(ep):
    """The two hosts, unless the episode says "hosts": false."""
    f = ROOT / "engine/hosts/rig.json"
    if ep.get("hosts") is False or not f.exists():
        return None
    rig = {k: v for k, v in json.loads(f.read_text()).items() if not k.startswith("_")}
    bad = [l["id"] for l in ep["lines"] if l.get("who") not in rig]
    if bad:
        raise SystemExit(f"lines without a host: {', '.join(bad)}. Add \"who\": one of {', '.join(rig)}")
    for k, v in rig.items():
        v["src"] = "data:image/png;base64," + base64.b64encode((f.parent / f"{k}.png").read_bytes()).decode()
    return rig


class Page:
    """A Chrome tab that draws the episode."""
    def __init__(self, folder, ep, tm):
        from playwright.sync_api import sync_playwright
        self.pw = sync_playwright().start()
        exe = shutil.which("google-chrome") or shutil.which("chromium")
        self.b = self.pw.chromium.launch(executable_path=exe, args=["--allow-file-access-from-files", "--no-sandbox"])
        self.p = self.b.new_page()
        self.errors = []
        self.p.on("pageerror", lambda e: self.errors.append(str(e)))
        self.p.goto((ROOT / "engine/player.html").as_uri())
        self.p.add_script_tag(path=str(folder / "scenes.js"))
        if self.errors:
            raise SystemExit("scenes.js error: " + self.errors[0])
        self.p.evaluate("([e,t,r])=>setup(e,t,r)", [ep, tm, load_rig(ep)])

    def jpg(self, T, q=.92):
        return base64.b64decode(self.p.evaluate("([T,q])=>grab(T,q)", [T, q]))

    def close(self):
        self.b.close(); self.pw.stop()


def stills(folder, ep, tm, out):
    """Two frames per line, on one sheet."""
    d = out / "stills"; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True)
    pg = Page(folder, ep, tm); n = 0
    for l in tm["lines"]:
        for f in (.35, .92):
            (d / f"{n:03d}.jpg").write_bytes(pg.jpg(l["start"] + f * (l["end"] - l["start"]))); n += 1
    pg.close()
    long = ep.get("format") == "long"; cols, w = (4, 640) if long else (8, 360)
    ff("-framerate", 1, "-i", d / "%03d.jpg", "-vf", f"scale={w}:-2,tile={cols}x{-(-n // cols)}:padding=6", "-frames:v", 1, out / "sheet.jpg")
    print("  sheet:", out / "sheet.jpg")


def film(folder, ep, tm, out):
    """Each scene is its own file, so changing one scene re-renders only that scene."""
    import hashlib
    d = out / "scenes"; d.mkdir(parents=True, exist_ok=True)
    stamp = (folder / "scenes.js").read_bytes() + (ROOT / "engine/stage.js").read_bytes() + b"".join(f.read_bytes() for f in sorted((ROOT / "engine/hosts").glob("*")))
    edges = [round(s["start"] * FPS) for s in tm["scenes"]] + [round(tm["total"] * FPS)]
    jobs = []
    for i, s in enumerate(tm["scenes"]):
        ln = [l for l in tm["lines"] if l["scene"] == s["name"]]
        key = hashlib.sha1(stamp + json.dumps([edges[i], edges[i + 1], ln, ep.get("format")]).encode()).hexdigest()[:10]
        jobs.append((d / f"{i:02d}-{s['name']}-{key}.mp4", edges[i], edges[i + 1]))
    todo = sorted([j for j in jobs if not j[0].exists()], key=lambda j: j[1] - j[2])

    def work(queue):
        if not queue:
            return
        pg = Page(folder, ep, tm)
        for f, a, b in queue:
            tmp = f.with_name("tmp-" + f.name)
            p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "mjpeg", "-framerate", str(FPS), "-i", "-", *ENC, *QUALITY[ep.get("format", "short")], str(tmp)], stdin=subprocess.PIPE)
            for k in range(a, b):
                p.stdin.write(pg.jpg((k + .5) / FPS))
            p.stdin.close()
            if p.wait() or pg.errors:
                raise SystemExit(f"Scene {f.name} failed: {pg.errors[:1]}")
            tmp.rename(f); print(f"  scene {f.name} ({b - a} frames)")
        pg.close()
    halves = [[], []]
    for j in todo:
        min(halves, key=lambda h: sum(x[2] - x[1] for x in h)).append(j)
    with ThreadPoolExecutor(2) as ex:
        list(ex.map(work, halves))
    (out / "list.txt").write_text("".join(f"file '{j[0].resolve()}'\n" for j in jobs))
    ff("-f", "concat", "-safe", 0, "-i", out / "list.txt", "-c", "copy", out / "silent.mp4")


def mix(ep, tm, track, out):
    n = len(track)
    seed = sum(map(ord, ep["slug"]))
    sf.write(out / "v.wav", track, voice.SR)
    sf.write(out / "m.wav", sound.music(tm["total"], seed, ep.get("bpm", 100))[:n] * .5, voice.SR)
    sf.write(out / "x.wav", np.clip(sound.effects(tm, tm["total"])[:n], -1, 1), voice.SR)
    g = (f"[0:a]highpass=f=75,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1:g=2.5,asplit[v][k];"
         f"[1:a]volume={ep.get('music', .34)}[m];[m][k]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=320[md];"
         f"[2:a]volume={ep.get('sfx', .55)}[x];[v][md][x]amix=inputs=3:normalize=0,aresample=48000")
    ff("-i", out / "v.wav", "-i", out / "m.wav", "-i", out / "x.wav", "-filter_complex", g, "-ac", 2, out / "mix.wav")
    ln = "loudnorm=I=-14:TP=-1.5:LRA=9"
    r = subprocess.run(["ffmpeg", "-i", str(out / "mix.wav"), "-af", ln + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    ln += f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    final = out / f"{ep['slug']}.mp4"
    ff("-i", out / "silent.mp4", "-i", out / "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", ln, "-ar", 48000, "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final)
    return final


def checks(ep, tm, final):
    """Fails loudly instead of letting a broken video reach the channel."""
    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(final)], capture_output=True, text=True).stdout)
    v = next(s for s in p["streams"] if s["codec_type"] == "video"); dur = float(p["format"]["duration"]); mb = int(p["format"]["size"]) / 1e6
    r = subprocess.run(["ffmpeg", "-i", str(final), "-vf", "blackdetect=d=0.2:pix_th=0.05,freezedetect=n=0.0005:d=2.5", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
    long = ep.get("format") == "long"
    res = [("size", (v["width"], v["height"]) == ((1920, 1080) if long else (1080, 1920)), f"{v['width']}x{v['height']}"),
           ("length", (180 <= dur <= 900) if long else (20 <= dur <= 62), f"{dur:.1f}s"),
           ("matches voice", abs(dur - tm["total"]) < .15, f"{dur - tm['total']:+.2f}s"),
           ("loudness", -15.5 <= lufs <= -12.5, f"{lufs} LUFS, peak {peak} dB"),
           ("no black frames", "black_start" not in r, ""), ("no frozen picture", "freeze_start" not in r, ""),
           ("under 100 MB", mb < 100, f"{mb:.1f} MB"), ("two or more sources", len(ep["sources"]) >= 2, str(len(ep["sources"])))]
    for n, ok, note in res:
        print(f"  {'PASS' if ok else 'FAIL'}  {n}  {note}")
    return all(x[1] for x in res)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("folder", type=Path); ap.add_argument("--stills", action="store_true"); a = ap.parse_args()
    folder = a.folder.resolve(); ep = load(folder); out = folder / "out"; out.mkdir(exist_ok=True); t0 = time.time()
    print("voice"); track, tm = voice.build(ep, out, load_rig(ep))
    (out / "timings.json").write_text(json.dumps(tm, ensure_ascii=False, indent=1), "utf-8")
    print(f"  {tm['total']:.1f}s, {len(tm['scenes'])} scenes")
    if a.stills:
        print("stills"); return stills(folder, ep, tm, out)
    print("film"); film(folder, ep, tm, out)
    print("sound"); final = mix(ep, tm, track, out)
    pg = Page(folder, ep, tm); (out / "cover.jpg").write_bytes(pg.jpg(ep.get("cover_at", tm["lines"][0]["end"] - .1), .95)); pg.close()
    src = "\n".join(f"- {s}" for s in ep["sources"])
    (out / "upload.json").write_text(json.dumps({"title": ep["title"], "description": f"{ep['description']}\n\nSources:\n{src}", "tags": ep["tags"], "category": "Education",
        "privacy_status": "private", "made_for_kids": False, "default_language": "hi", "file": final.name}, ensure_ascii=False, indent=1), "utf-8")
    print("checks"); ok = checks(ep, tm, final)
    print(f"done in {time.time() - t0:.0f}s -> {final}"); sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
