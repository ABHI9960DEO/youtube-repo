"""Text -> speech with Kokoro (free, Apache-2.0, runs on CPU), plus word timings for captions."""
import hashlib, json, os, subprocess
from pathlib import Path
import numpy as np, soundfile as sf

MODELS = Path(os.environ.get("KOKORO_DIR", Path(__file__).resolve().parent.parent / "models"))
URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"      # v1.1 also reports when each sound is spoken
FILES = {"kokoro-v1.0.onnx": 325505369, "voices-v1.0.bin": 28214398}
SR = 24000
_k = None


def ensure_models():
    MODELS.mkdir(parents=True, exist_ok=True)
    for name, size in FILES.items():
        f = MODELS / name
        if f.exists() and f.stat().st_size == size:
            continue
        print(f"  downloading voice file {name} ({size // 1_000_000} MB, first run only)")
        part = f.with_suffix(".part")
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", str(part), URL + name], check=True)
        if part.stat().st_size != size:
            raise SystemExit(f"{name} downloaded with the wrong size; run again")
        part.rename(f)


# how open (0-1) and how wide (0-1) the mouth is for each sound
MOUTH = {**{c: (1, .8) for c in "aɑ"}, **{c: (.7, .8) for c in "ʌɐæ"}, "ə": (.45, .75), **{c: (.55, 1) for c in "eɛ"}, **{c: (.3, 1) for c in "iɪj"},
         **{c: (.65, .5) for c in "oɔ"}, **{c: (.35, .4) for c in "uʊw"}, **{c: (0, .8) for c in "mbp"}, **{c: (.12, .8) for c in "fvʋ"}}


def _repitch(a, p):
    """Play faster/slower by p (changes pitch); the caller speaks slower/faster first, so length stays the same."""
    n, m = len(a), int(round(len(a) / p))
    f = np.fft.rfft(a)
    g = np.zeros(m // 2 + 1, complex)
    k = min(len(f), len(g))
    g[:k] = f[:k]
    return (np.fft.irfft(g, m) * m / n).astype("float32")


def speak(text, voice, speed, lang, cache: Path, pitch=1.0):
    """Audio, [start, end] of every spoken word, and mouth shapes. Cached, so only changed lines are voiced again."""
    global _k
    text = text.replace("।", ".").replace("_", " ")   # the voice drops the Hindi full stop, so it would not pause
    key = hashlib.sha1(f"3|{text}|{voice}|{speed}|{lang}|{pitch}".encode()).hexdigest()[:16]
    f = cache / f"{key}.wav"
    if not f.exists():
        if _k is None:
            from kokoro_onnx import Kokoro
            ensure_models()
            _k = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
        a, sr, marks = _k.create_timed(text, voice=voice, speed=speed / pitch, lang=lang, sentence_pause=.2, clause_pause=.08)
        assert sr == SR and marks, "voice model gave no timings; delete the models folder and run again"
        words, mouth, cur = [], [], None
        if pitch != 1:
            a = _repitch(a, pitch)
        for m in marks:
            t0, t1 = m.start / pitch, m.end / pitch
            if m.phoneme in "ːˈˌ" and mouth:
                mouth[-1][1] = t1                     # length and stress marks hold the shape
            elif m.phoneme not in "ˈˌ":
                mouth.append([t0, t1, *(MOUTH.get(m.phoneme, (.2, .8)) if m.phoneme not in " .,!?;:" else (0, .8))])
            if m.phoneme == " ":
                cur = None
            elif m.phoneme not in ".,!?;:":
                if cur is None:
                    cur = [t0, t1]; words.append(cur)
                cur[1] = t1
        cache.mkdir(parents=True, exist_ok=True)
        f.with_suffix(".json").write_text(json.dumps([words, mouth]))
        sf.write(f, a, SR)
    return sf.read(f, dtype="float32")[0], *json.loads(f.with_suffix(".json").read_text())


def word_times(say, cap, spoken):
    """Match caption words to spoken words. 'एक_सौ_बीस' in say counts as one caption word (120)."""
    groups = [g.split("_") for g in say.split()]
    n = sum(map(len, groups))
    if len(spoken) == n:
        at = spoken
    else:                                             # the voice merged or split a word: spread by length instead
        flat = [w for g in groups for w in g]
        tot, a0, a1, acc, at = sum(map(len, flat)), spoken[0][0], spoken[-1][1], 0, []
        for w in flat:
            at.append([a0 + (a1 - a0) * acc / tot, a0 + (a1 - a0) * (acc + len(w)) / tot]); acc += len(w)
    out, i = [], 0
    for g, c in zip(groups, cap.split()):
        out.append({"text": c, "start": round(at[i][0], 3), "end": round(at[i + len(g) - 1][1], 3)}); i += len(g)
    for x, y in zip(out, out[1:]):                    # keep the highlight on until the next word, except over a pause
        if y["start"] - x["end"] < .15:
            x["end"] = y["start"]
    return out


def build(ep, out: Path, rig=None):
    """Voice every line. Returns the voice track and the timings the animation follows."""
    voice, speed, lang = ep.get("voice", "hm_omega"), ep.get("speed", 1.0), ep.get("lang", "hi")
    T, lines, scenes, bits = ep.get("lead", 0.12), [], [], []
    for ln in ep["lines"]:
        h = (rig or {}).get(ln.get("who"), {})
        a, spoken, mouth = speak(ln["say"], h.get("voice", voice), ln.get("speed", speed), lang, out / "voice", h.get("pitch", 1.0))
        d = len(a) / SR
        ws = [{**w, "start": round(w["start"] + T, 3), "end": round(w["end"] + T, 3)} for w in word_times(ln["say"], ln["cap"], spoken)]
        if not scenes or scenes[-1]["name"] != ln["scene"]:
            if scenes:
                scenes[-1]["end"] = round(T - .06, 3)
            scenes.append({"name": ln["scene"], "start": 0.0 if not scenes else round(T - .06, 3)})
        lines.append({"id": ln["id"], "scene": ln["scene"], "start": round(T, 3), "end": round(T + d, 3), "words": ws, "sfx": ln.get("sfx", []), "who": ln.get("who"),
                      "mouth": [[round(m[0] + T, 3), round(m[1] + T, 3), m[2], m[3]] for m in mouth] if h else []})
        bits.append((T, a))
        T += d + ln.get("gap", 0.16)
    total = round((T + ep.get("tail", 0.7)) * 30) / 30
    scenes[-1]["end"] = total
    track = np.zeros(int(total * SR) + SR, "float32")
    for t, a in bits:
        i = int(t * SR)
        track[i:i + len(a)] += a
    return track[: int(total * SR)], {"total": total, "scenes": scenes, "lines": lines}
