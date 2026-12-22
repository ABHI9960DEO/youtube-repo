"""Original music bed and sound effects, made from maths, so nothing here can get a copyright claim."""
import numpy as np

SR = 24000
rng = np.random.default_rng(7)


def _env(n, a=.005, d=.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)


def _band(n, lo, hi):
    """Noise limited to a frequency band."""
    f = np.fft.rfft(rng.standard_normal(n))
    hz = np.fft.rfftfreq(n, 1 / SR)
    f *= np.exp(-((np.log(np.maximum(hz, 1)) - np.log((lo * hi) ** .5)) / (np.log(hi / lo) / 2)) ** 4)
    a = np.fft.irfft(f, n)
    return a / (np.abs(a).max() + 1e-9)


def _pluck(hz, dur=1.2, bright=.5):
    n = int(SR * dur)
    p = max(2, int(SR / hz))
    buf = rng.uniform(-1, 1, p)
    for _ in range(int(3 + (1 - bright) * 8)):
        buf = (buf + np.roll(buf, 1)) / 2
    out = np.empty(n)
    i = 0
    while i < n:                                   # Karplus-Strong, one period at a time
        m = min(p, n - i)
        out[i:i + m] = buf[:m]
        buf = .996 * (buf + np.roll(buf, 1)) / 2
        i += p
    out *= _env(n, .002, dur * .45)
    return out / (np.abs(out).max() + 1e-9)


def _drum(f0, f1, d=.16):
    n = int(SR * .5)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 28)) / SR) * _env(n, .002, d)


def music(total, seed=0, bpm=100):
    """Light plucked loop with a tabla-like beat. The seed changes scale, key and pattern for each episode."""
    r = np.random.default_rng(seed)
    scale = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 2, 5, 7, 9]][r.integers(3)]
    root = 196 * 2 ** (r.integers(-3, 4) / 12)
    beat = 60 / bpm
    out = np.zeros(int(SR * (total + 3)))

    def add(a, t, g):
        i = int(t * SR)
        if i < len(out):
            m = min(len(a), len(out) - i)
            out[i:i + m] += g * a[:m]
    notes = [_pluck(root * 2 ** ((s + 12 * o) / 12)) for o in (0, 1) for s in scale]
    bass = [_pluck(root / 2 * 2 ** (s / 12), 1.4, .1) for s in (scale[0], scale[3], scale[2], scale[0])]
    dha, tin, ge = _drum(210, 92, .2), _drum(430, 330, .07), _drum(130, 70, .24)
    motif = [r.integers(0, len(notes), 8) for _ in range(2)]
    rest = [r.random(8) < .3 for _ in range(2)]
    for bar in range(int(total / (beat * 4)) + 1):
        b0 = bar * beat * 4
        add(bass[bar % 4], b0, .55)
        for k in range(8):
            v = (bar // 2) % 2
            if not rest[v][k]:
                add(notes[motif[v][k]], b0 + k * beat / 2, .34 if k % 2 else .44)
        for k, d, g in ((0, dha, .5), (1.5, tin, .22), (2, ge, .42), (2.5, tin, .2), (3, dha, .34), (3.5, tin, .24)):
            add(d, b0 + k * beat, g)
    out = out[: int(SR * total)]
    fade = int(SR * .9)
    out[-fade:] *= np.linspace(1, 0, fade) ** 1.5
    return (out / np.abs(out).max()).astype("float32")


def sfx(name, dur=None):
    n = lambda s: int(SR * s)
    if name == "whistle":                          # cooker whistle: hiss that swells, with a thin tone in it
        N = n(dur or 1.5); t = np.arange(N) / SR
        a = .8 * _band(N, 2600, 7500) + .25 * np.sin(2 * np.pi * (2900 + 60 * np.sin(2 * np.pi * 7 * t)) * t)
        return a * np.minimum(1, t / .12) * np.minimum(1, (t[-1] - t) / .35)
    if name == "hiss":
        N = n(dur or .9); return _band(N, 2500, 8000) * _env(N, .04, .3)
    if name == "whoosh":
        N = n(dur or .45); t = np.linspace(0, 1, N); return _band(N, 400, 2600) * np.sin(np.pi * t) ** 2
    if name == "clank":
        N = n(.6); t = np.arange(N) / SR
        a = sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, g, d in ((523, .5, 14), (1187, .35, 17), (1973, .25, 22), (3011, .15, 30)))
        th = _drum(180, 70, .08)
        a[:len(th)] += .6 * th
        return a
    if name == "pop":
        N = n(.14); t = np.arange(N) / SR; return np.sin(2 * np.pi * (420 + 2600 * t) * t) * np.exp(-t * 32)
    if name == "tick":
        N = n(.05); return _band(N, 1800, 5200) * _env(N, .001, .008)
    if name == "ding":
        N = n(1.0); t = np.arange(N) / SR; return sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, g, d in ((1319, .6, 5), (2637, .3, 8), (3955, .12, 12)))
    if name == "thud":
        return _drum(150, 48, .16)
    if name == "bubble":
        N = n(dur or 1.2); out = np.zeros(N)
        for i in range(int(N / SR * 14)):
            p = sfx("pop") * rng.uniform(.2, .6); j = rng.integers(0, max(1, N - len(p))); out[j:j + len(p)] += p
        return out
    raise SystemExit(f"Unknown sound effect '{name}'. Use: whistle hiss whoosh clank pop tick ding thud bubble")


def effects(tm, total):
    out = np.zeros(int(SR * total) + SR * 3)
    for ln in tm["lines"]:
        for fx in ln["sfx"]:
            t = ln["start"] + fx.get("at", 0)
            if "word" in fx:
                k = lambda x: "".join(c for c in x.lower() if c.isalnum())
                hit = [w for w in ln["words"] if k(w["text"]) == k(fx["word"])]
                if not hit:
                    raise SystemExit(f"Sound effect points at word '{fx['word']}' that is not in line {ln['id']}")
                t = hit[0]["start"] + fx.get("at", 0)
            a = sfx(fx["name"], fx.get("dur"))
            i = max(0, int(t * SR))
            out[i:i + len(a)] += a * fx.get("gain", .5)
    return out[: int(SR * total)].astype("float32")
