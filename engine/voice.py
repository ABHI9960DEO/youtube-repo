"""Hindi narration, plus the exact moment every word is spoken.

Speaking:  Supertonic 3 (offline). Voices are numbers 0-9; the channel's voice is set in channel.json.
Listening: Omnilingual ASR hears each take back. That gives the word timings, and catches mumbled takes so they are spoken again.
"""
import hashlib, json, os, re, subprocess, tarfile
from pathlib import Path
import numpy as np, soundfile as sf

MODELS = Path(os.environ.get("VOICE_DIR", Path(__file__).resolve().parent.parent / "models"))
URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/"
PACKS = {"speak": ("tts-models/", "sherpa-onnx-supertonic-3-tts-int8-2026-05-11", 128774318, "vocoder.int8.onnx"),
         "listen": ("asr-models/", "sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-v2-int8-2026-02-05", 292313120, "model.int8.onnx")}
SR = 44100
GOOD, TAKES = -.06, 5        # a take scoring above GOOD is clear; otherwise try again and keep the best of TAKES
_tts = _asr = _tok = None


def pack(kind):
    """Folder of a model; downloads it on first use."""
    group, name, size, probe = PACKS[kind]
    d = MODELS / name
    if not (d / probe).exists():
        MODELS.mkdir(parents=True, exist_ok=True)
        print(f"  downloading the '{kind}' model ({size // 1_000_000} MB, first run only)")
        f = MODELS / (name + ".part")
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", str(f), URL + group + name + ".tar.bz2"], check=True)
        if f.stat().st_size != size:
            raise SystemExit(f"{name} downloaded with the wrong size; run again")
        with tarfile.open(f, "r:bz2") as t:
            t.extractall(MODELS, filter="data")
        f.unlink()
    return d


# ---------- speaking ----------
def say(text, voice, speed):
    global _tts
    import sherpa_onnx as so
    if _tts is None:
        d = pack("speak")
        _tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=os.cpu_count() or 2, supertonic=so.OfflineTtsSupertonicModelConfig(
            tts_json=str(d / "tts.json"), unicode_indexer=str(d / "unicode_indexer.bin"), voice_style=str(d / "voice.bin"),
            **{k: str(d / f"{k}.int8.onnx") for k in ("duration_predictor", "text_encoder", "vector_estimator", "vocoder")}))))
        assert _tts.sample_rate == SR
    g = so.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = int(voice), float(speed), 16, {"lang": "hi"}
    return np.array(_tts.generate(text, g).samples, dtype="float32")


# ---------- listening ----------
def _to16k(a):
    n, m = len(a), int(len(a) * 16000 / SR)
    return (np.fft.irfft(np.fft.rfft(a)[: m // 2 + 1], m) * m / n).astype("float32")


def hear(a):
    """Log-probability of each Devanagari letter in each 20 ms frame."""
    global _asr, _tok
    if _asr is None:
        import onnxruntime as ort
        d = pack("listen"); o = ort.SessionOptions(); o.intra_op_num_threads = os.cpu_count() or 2
        _asr = ort.InferenceSession(str(d / "model.int8.onnx"), o)
        _tok = {}
        for l in (d / "tokens.txt").read_text("utf-8").split("\n"):
            t, _, i = l.rpartition(" ")
            if i and (t in ("", " ", "<s>") or re.fullmatch("[\u0900-\u0963\u0970-\u097f]", t)):
                _tok["_" if t == "<s>" else t or " "] = int(i)          # "_" is the blank, id 0
    pad = np.zeros(3200, "float32"); x = np.concatenate([pad, _to16k(a), pad]); x = (x - x.mean()) / (x.std() + 1e-6)
    y = _asr.run(None, {"x": x[None]})[0][0].astype("float64")
    m = np.full(y.shape[1], -1e9); m[list(_tok.values())] = 0; y = y + m; y -= y.max(1, keepdims=True); y -= np.log(np.exp(y).sum(1, keepdims=True))
    return y, len(x) / 16000 / len(y)


def follow(a, text):
    """[start, end] of every word of text inside the audio, and how clearly it was spoken (0 = perfect, lower = worse)."""
    y, dt = hear(a)
    words = [re.sub("[^\u0900-\u0963]", "", w) for w in text.split()]
    ids, own = [], []
    for k, w in enumerate(words):
        if k:
            ids.append(_tok[" "]); own.append(-1)
        for c in w:
            ids.append(_tok[c]); own.append(k)
    lab = [0] + [z for i in ids for z in (i, 0)]
    n, T = len(lab), len(y)
    if T < len(ids) + 2:
        return None, -9.0
    e = y[:, lab]; inf = -1e18
    skip = np.array([k >= 2 and lab[k] != 0 and lab[k] != lab[k - 2] for k in range(n)])
    d = np.full(n, inf); d[:2] = e[0, :2]; back = np.zeros((T, n), int)
    for t in range(1, T):                                 # best path through the letters
        o = np.stack([d, np.r_[inf, d[:-1]], np.where(skip, np.r_[inf, inf, d[:-2]], inf)])
        back[t] = o.argmax(0); d = o.max(0) + e[t]
    j = n - 1 if d[-1] > d[-2] else n - 2
    clear, path = (d[j] - y.max(1).sum()) / len(ids), []
    for t in range(T - 1, -1, -1):
        path.append(j); j -= back[t, j]
    path, out = path[::-1], []
    for k in range(len(words)):
        f = [t for t, p in enumerate(path) if p % 2 and own[p // 2] == k]
        out.append([f[0] * dt - .2 + .03, (f[-1] + 1) * dt - .2 + .08])      # letters show up 30 ms early; checked against 239 known words
    return out, clear


def speak(text, voice, speed, cache: Path):
    """Audio and word times of one line. Cached, so only changed lines are voiced again."""
    text = text.replace("।", ".").replace("_", " ")
    f = cache / (hashlib.sha1(f"4|{text}|{voice}|{speed}".encode()).hexdigest()[:16] + ".wav")
    if not f.exists():
        best = None
        for k in range(TAKES):
            a = say(text, voice, speed); w, c = follow(a, text)
            if w and (best is None or c > best[2]):
                best = (a, w, c)
            if best and best[2] > GOOD:
                break
        if best is None:
            raise SystemExit(f"could not voice: {text}")
        a, w, c = best
        i0, i1 = int(max(0, w[0][0] - .07) * SR), int(min(len(a) / SR, w[-1][1] + .16) * SR)     # trim silence so gaps are ours
        a = a[i0:i1].copy(); w = [[max(0, x - i0 / SR), min((i1 - i0) / SR, z - i0 / SR)] for x, z in w]
        r = int(.012 * SR); a[:r] *= np.linspace(0, 1, r); r *= 4; a[-r:] *= np.linspace(1, 0, r)
        loud = np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) if (np.abs(a) > .02).any() else 1
        a *= min(.12 / loud, .95 / (np.abs(a).max() + 1e-9))                                    # same loudness for every line
        cache.mkdir(parents=True, exist_ok=True)
        f.with_suffix(".json").write_text(json.dumps({"words": w, "clear": round(float(c), 3), "takes": k + 1}))
        sf.write(f, a, SR)
    j = json.loads(f.with_suffix(".json").read_text())
    return sf.read(f, dtype="float32")[0], j["words"], j


def word_times(text, cap, spoken):
    """Match caption words to spoken words. 'एक_सौ_बीस' in say counts as one caption word (120)."""
    out, i = [], 0
    for g, c in zip((g.split("_") for g in text.split()), cap.split()):
        out.append({"text": c, "start": round(spoken[i][0], 3), "end": round(spoken[i + len(g) - 1][1], 3)}); i += len(g)
    for x, y in zip(out, out[1:]):                    # keep the highlight on until the next word, except over a pause
        if y["start"] - x["end"] < .15:
            x["end"] = y["start"]
    return out


def build(ep, out: Path):
    """Voice every line. Returns the voice track and the timings the animation follows."""
    T, lines, scenes, bits = ep.get("lead", 0.12), [], [], []
    for ln in ep["lines"]:
        a, spoken, info = speak(ln["say"], ep["voice"], ln.get("speed", ep.get("speed", 1.0)), out / "voice")
        if info["clear"] < -.35:
            print(f"  listen to '{ln['id']}': the voice may be unclear ({info['clear']}). Number words always score low; otherwise a simpler word usually fixes it: {ln['say']}")
        d = len(a) / SR
        ws = [{**w, "start": round(w["start"] + T, 3), "end": round(w["end"] + T, 3)} for w in word_times(ln["say"], ln["cap"], spoken)]
        if not scenes or scenes[-1]["name"] != ln["scene"]:
            if scenes:
                scenes[-1]["end"] = round(T - .06, 3)
            scenes.append({"name": ln["scene"], "start": 0.0 if not scenes else round(T - .06, 3)})
        lines.append({"id": ln["id"], "scene": ln["scene"], "start": round(T, 3), "end": round(T + d, 3), "words": ws, "sfx": ln.get("sfx", [])})
        bits.append((T, a))
        T += d + ln.get("gap", 0.16)
    total = round((T + ep.get("tail", 0.7)) * 30) / 30
    scenes[-1]["end"] = total
    track = np.zeros(int(total * SR) + SR, "float32")
    for t, a in bits:
        i = int(t * SR)
        track[i:i + len(a)] += a
    return track[: int(total * SR)], {"total": total, "scenes": scenes, "lines": lines}
