"""Render one Mythora episode: voice (edge-tts, Iraqi Arabic), timeline,
canvas frames (Chrome via Playwright), music, final mix -> mp4.

usage: python engine/build.py episodes/ep01.json out/ep01.mp4 [--stills 3,10,20] [--no-tts]
"""
import argparse, asyncio, base64, json, os, subprocess, sys, wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
SR = 48000
FPS = 30
VOICE = os.environ.get("REEL_VOICE", "ar-SA-HamedNeural")


def sh(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout
    return float(out.strip())


def read_wav(path):
    sh(["ffmpeg", "-y", "-i", str(path), "-ac", "1", "-ar", str(SR), str(path) + ".wav"])
    with wave.open(str(path) + ".wav") as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a


async def tts_all(lines, work):
    import edge_tts
    for i, ln in enumerate(lines):
        p = work / f"vo_{i:02d}.mp3"
        if p.exists() and p.stat().st_size > 1000:
            continue
        for attempt in range(4):
            try:
                await edge_tts.Communicate(ln["text"], VOICE, rate="+6%", pitch="-2Hz").save(str(p))
                break
            except Exception as e:  # network hiccup: retry
                print("tts retry", i, e, file=sys.stderr)
                await asyncio.sleep(3 * (attempt + 1))
        else:
            raise RuntimeError(f"tts failed for line {i}")


def align_by_silence(x, texts, off=8, minlen=12, merge=6, lb=2.0, smooth=5):
    """Split one narration take into lines when no word timings exist: detect pauses,
    then match them to boundaries expected from each line's length (monotonic DP).
    Tuned on episodes with known word timings (error < 0.4 s)."""
    hop = int(0.01 * SR); n = len(x) // hop
    e = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    db = np.convolve(20 * np.log10(e + 1e-9), np.ones(smooth) / smooth, mode="same")
    sil = db < np.percentile(db, 50) - off
    i = 0
    while i < n:  # close short speech blips inside silence
        j = i
        while j < n and sil[j] == sil[i]: j += 1
        if not sil[i] and j - i < merge and i > 0 and j < n: sil[i:j] = True
        i = j
    gaps = []; i = 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]: j += 1
            if j - i >= minlen and i > 0 and j < n: gaps.append((i * 0.01, j * 0.01))
            i = j
        else: i += 1
    start = next(k for k in range(n) if not sil[k]) * 0.01
    end = (n - next(k for k in range(n) if not sil[n - 1 - k])) * 0.01
    w = np.array([len(t) for t in texts], float); expect = start + np.cumsum(w)[:-1] / w.sum() * (end - start)
    G, B = len(gaps), len(expect)
    if G < B: raise RuntimeError(f"not enough pauses ({G}) for {B} boundaries")
    mid = np.array([(a + b) / 2 for a, b in gaps]); ln = np.array([b - a for a, b in gaps])
    cost = np.full((B + 1, G + 1), 1e18); cost[0, :] = 0; take = np.zeros((B + 1, G + 1), bool)
    for b in range(1, B + 1):
        for g in range(1, G + 1):
            best, tk = cost[b, g - 1], False
            m = cost[b - 1, g - 1] + abs(mid[g - 1] - expect[b - 1]) - ln[g - 1] * lb
            if m < best: best, tk = m, True
            cost[b, g], take[b, g] = best, tk
    picks = []; b, g = B, G
    while b > 0 and g > 0:
        if take[b, g]: picks.append(g - 1); b -= 1; g -= 1
        else: g -= 1
    lines = []; t0 = start
    for k in picks[::-1]:
        lines.append({"t0": t0, "t1": gaps[k][0]}); t0 = gaps[k][1]
    lines.append({"t0": t0, "t1": end})
    return lines


def timeline(ep, durs):
    lines = ep["lines"]
    t = 1.6  # cold open before the first line
    caps, scenes = [], []
    for i, (ln, d) in enumerate(zip(lines, durs)):
        s, e = t, t + d
        caps.append({"t0": s, "t1": e + 0.15, "text": "" if ln.get("nocap") else ln["text"]})
        nxt = lines[i + 1]["scene"] if i + 1 < len(lines) else None
        gap = 0.25 if nxt == ln["scene"] else 0.6
        if not scenes or scenes[-1]["type"] != ln["scene"]:
            scenes.append({"type": ln["scene"], "t0": 0 if not scenes else scenes[-1]["t1"], "t1": None, "lines": []})
        scenes[-1]["lines"].append({"t0": s, "t1": e})
        t = e + gap
        scenes[-1]["t1"] = t - gap / 2 if nxt else None
    total = t + 2.2
    scenes[-1]["t1"] = total
    tl = {k: ep.get(k) for k in ("ep", "total", "forces", "enemy", "enemy_from", "recap", "hours_left", "choice")}
    tl.update({"scenes": scenes, "captions": caps, "duration": total})
    return tl


def render_frames(tl, out_video, stills=None, outdir=None):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        exe = os.environ.get("CHROME") or ("/usr/bin/google-chrome" if Path("/usr/bin/google-chrome").exists() else None)
        br = pw.chromium.launch(executable_path=exe, args=["--disable-web-security", "--allow-file-access-from-files"])
        pg = br.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto((HERE / "reel.html").as_uri())
        pg.wait_for_timeout(800)
        print("images:", pg.evaluate("tl => window.setup(tl)", tl))
        if stills:
            for s in stills:
                url = pg.evaluate("t => window.frame(t, 0.9)", s)
                Path(outdir, f"still_{s:05.1f}.jpg").write_bytes(base64.b64decode(url.split(",", 1)[1]))
            br.close()
            return
        n = int(tl["duration"] * FPS)
        ff = subprocess.Popen(["ffmpeg", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
                               "-r", str(FPS), str(out_video)], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
        for f in range(n):
            url = pg.evaluate("t => window.frame(t, 0.92)", f / FPS)
            ff.stdin.write(base64.b64decode(url.split(",", 1)[1]))
            if f % 150 == 0:
                print(f"frame {f}/{n}", flush=True)
        ff.stdin.close(); ff.wait()
        br.close()
        if ff.returncode:
            raise RuntimeError("ffmpeg failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode"); ap.add_argument("out")
    ap.add_argument("--stills", default=None)
    ap.add_argument("--no-tts", action="store_true")
    a = ap.parse_args()
    ep = json.loads(Path(a.episode).read_text(encoding="utf-8"))
    out = Path(a.out); out.parent.mkdir(parents=True, exist_ok=True)
    work = out.parent / (out.stem + "_work"); work.mkdir(exist_ok=True)

    vo_json = Path(a.episode).with_suffix(".vo.json")
    if vo_json.exists() and not a.no_tts:
        # human narration (ElevenLabs): one take for the whole script + word timings
        vo = json.loads(vo_json.read_text(encoding="utf-8"))
        mp3 = work / "narration.mp3"
        local = Path(a.episode).with_suffix(".vo.mp3")
        if local.exists():
            mp3.write_bytes(local.read_bytes())
        elif not mp3.exists():
            import urllib.request
            urllib.request.urlretrieve(vo["url"], mp3)
        full = read_wav(mp3)
        if not vo.get("lines"):
            vo["lines"] = align_by_silence(full, [l["text"] for l in ep["lines"]])
            print("aligned by silence:", [(round(a["t0"], 2), round(a["t1"], 2)) for a in vo["lines"]])
        clips = []
        for seg_ in vo["lines"]:
            s0 = max(0, int((seg_["t0"] - 0.06) * SR)); s1 = min(len(full), int((seg_["t1"] + 0.12) * SR))
            c = full[s0:s1].copy(); f = int(0.03 * SR); c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
            clips.append(c)
        durs = [len(c) / SR for c in clips]
    elif a.no_tts:
        durs = [max(1.6, len(l["text"].split()) * 0.42) for l in ep["lines"]]
        vo = None
    else:
        asyncio.run(tts_all(ep["lines"], work))
        clips = [read_wav(work / f"vo_{i:02d}.mp3") for i in range(len(ep["lines"]))]
        durs = [len(c) / SR for c in clips]

    tl = timeline(ep, durs)
    (work / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    print("duration", round(tl["duration"], 2))

    if a.stills:
        render_frames(tl, None, [float(x) for x in a.stills.split(",")], work)
        return

    vid = work / "video.mp4"
    render_frames(tl, vid)

    # audio: voice track + music with ducking
    sys.path.insert(0, str(HERE))
    from music import score
    n = int(tl["duration"] * SR) + SR
    voice = np.zeros(n, np.float32)
    if not a.no_tts:
        for c, cap in zip(clips, tl["captions"]):
            s = int(cap["t0"] * SR); voice[s:s + len(c)] += c[: n - s]
    mus = score(tl, SR)[:n]
    if len(mus) < n:
        mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    env = np.convolve((np.abs(voice) > 0.02).astype(np.float32), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
    duck = 1.0 - 0.55 * np.clip(env * 3, 0, 1)
    mix = mus * duck[:, None] * 0.8 + voice[:, None] * 1.15
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    mix = mix[: int(tl["duration"] * SR)]
    pcm = (mix * 32767).astype(np.int16)
    with wave.open(str(work / "mix.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    sh(["ffmpeg", "-y", "-i", str(vid), "-i", str(work / "mix.wav"), "-map", "0:v", "-map", "1:a",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(out)])
    print("wrote", out, round(dur(out), 2), "s")


if __name__ == "__main__":
    main()
