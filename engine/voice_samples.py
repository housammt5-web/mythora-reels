import asyncio, edge_tts, subprocess, os
TEXT = "بغداد، الساعة الثانية بعد منتصف الليل. عشرة آلاف مقاتل يتقدمون من الشمال... وفي وجههم جندي عراقي واحد، اسمه علي."
VOICES = [
 ("1", "en-US-AndrewMultilingualNeural", "+0%", "+0Hz"),
 ("2", "en-US-BrianMultilingualNeural", "+0%", "+0Hz"),
 ("3", "fr-FR-RemyMultilingualNeural", "+0%", "+0Hz"),
 ("4", "de-DE-FlorianMultilingualNeural", "+0%", "+0Hz"),
 ("5", "it-IT-GiuseppeMultilingualNeural", "+0%", "+0Hz"),
 ("6", "ar-SA-HamedNeural", "-4%", "-6Hz"),
 ("7", "ar-AE-HamdanNeural", "-4%", "-4Hz"),
 ("8", "ar-JO-TaimNeural", "-4%", "-4Hz"),
]
async def main():
    os.makedirs("samples", exist_ok=True)
    for n, v, r, p in VOICES:
        raw = f"samples/raw_{n}.mp3"
        try:
            await edge_tts.Communicate(TEXT, v, rate=r, pitch=p).save(raw)
        except Exception as e:
            print("fail", v, e); continue
        # cinematic narrator chain: warmth, light compression, small room
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af",
            "highpass=f=70,lowshelf=g=3:f=180,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=10:release=200,aecho=0.8:0.5:40:0.12,loudnorm=I=-16",
            "-ar", "44100", "-b:a", "160k", f"samples/voice_{n}.mp3"], check=True)
        print("ok", n, v)
asyncio.run(main())
