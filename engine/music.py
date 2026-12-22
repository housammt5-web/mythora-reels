"""Synthesized cinematic score that follows the episode timeline."""
import numpy as np


def _lp(x, a):
    # one-pole low-pass, vectorized via cumulative filter approximation
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)


def _env(n, sr, a, d):
    t = np.arange(n) / sr
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / d)


def _hit(sr, f0=62, dur=1.6, noise=0.5, seed=0):
    n = int(dur * sr); t = np.arange(n) / sr
    f = f0 * (1 + 1.8 * np.exp(-t * 18))
    body = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 3.2)
    r = np.random.default_rng(seed)
    nz = _lp(r.standard_normal(n), 0.08) * np.exp(-t * 14) * noise
    return (body + nz) * 0.9


def _pad(sr, freqs, dur, seed=1):
    n = int(dur * sr); t = np.arange(n) / sr
    out = np.zeros(n)
    r = np.random.default_rng(seed)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ph = r.random() * 6.28
            saw = 2 * ((t * f * (1 + det / 100) + ph / 6.28) % 1) - 1
            out += saw
    out = _lp(out / (len(freqs) * 3), 0.03)
    fade = np.minimum(1, np.minimum(t / 1.2, (dur - t) / 1.2).clip(0))
    return out * fade


def score(tl, sr):
    D = tl["duration"] + 1
    n = int(D * sr); t = np.arange(n) / sr
    L = np.zeros(n); R = np.zeros(n)
    rng = np.random.default_rng(7)

    def add(sig, at, gain=1.0, pan=0.0):
        s = int(at * sr)
        if s >= n: return
        e = min(n, s + len(sig)); seg = sig[: e - s] * gain
        L[s:e] += seg * (1 - pan) ; R[s:e] += seg * (1 + pan)

    # drone + wind
    drone = (np.sin(2 * np.pi * 49 * t) * 0.5 + np.sin(2 * np.pi * 73.4 * t + 1) * 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.08 * t))
    wind = _lp(rng.standard_normal(n), 0.01) * 3.0 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t + 2))
    L += (drone + wind) * 0.18; R += (drone * 0.95 + np.roll(wind, 900)) * 0.18

    # radio static at the cold open
    st = int(0.7 * sr)
    static = rng.standard_normal(st) * np.linspace(1, 0, st) * 0.35
    add(static, 0.0)

    scenes = tl["scenes"]
    chords = [[146.8, 174.6, 220.0], [116.5, 146.8, 174.6], [98.0, 116.5, 146.8], [110.0, 138.6, 164.8]]  # Dm Bb Gm A
    for i, sc in enumerate(scenes):
        t0, t1 = sc["t0"], sc["t1"]
        if i > 0:
            add(_hit(sr, 58, 2.0, 0.6, i), t0, 0.9)
        pad = _pad(sr, chords[i % 4], (t1 - t0) + 1.2, i)
        add(pad, max(0, t0 - 0.3), 0.32 if sc["type"] != "title" else 0.2, 0.15 * ((-1) ** i))
        ty = sc["type"]
        if ty in ("map", "enemy", "countdown", "recap", "forces"):
            beat = 60 / 88
            k = 0
            while t0 + k * beat < t1 - 0.2:
                g = 0.55 if k % 4 == 0 else 0.3
                add(_hit(sr, 72 if k % 2 else 55, 0.7, 0.35, 100 + k), t0 + k * beat, g)
                k += 1
        if ty == "countdown":
            tick = np.sin(2 * np.pi * 2400 * np.arange(int(0.03 * sr)) / sr) * np.exp(-np.arange(int(0.03 * sr)) / (0.006 * sr))
            k = 0
            while t0 + k * 0.5 < t1:
                add(tick, t0 + k * 0.5, 0.25, 0.3 * ((-1) ** k)); k += 1
        if ty == "choice":
            # riser into the choice, then a sting
            rl = 2.2; rn = int(rl * sr); rt = np.arange(rn) / sr
            riser = _lp(rng.standard_normal(rn), 0.2) * (rt / rl) ** 2 * 0.6 + np.sin(2 * np.pi * (200 + 600 * (rt / rl) ** 2) * rt) * (rt / rl) ** 3 * 0.15
            add(riser, max(0, t0 - rl), 0.8)
            add(_hit(sr, 45, 3.0, 0.9, 999), t0, 1.2)
            sting = _pad(sr, [293.7, 349.2, 440.0, 587.3], 2.5, 5)
            add(sting, t0, 0.35)
    # final boom
    add(_hit(sr, 40, 3.5, 1.0, 4242), scenes[-1]["t0"], 1.0)

    out = np.stack([L, R], 1)
    out /= max(1e-6, np.abs(out).max()) / 0.8
    return out.astype(np.float32)
