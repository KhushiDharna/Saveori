"""Builds every image, the video and the caption file for the Kitchen guide page.

All media is drawn here from scratch (Pillow shapes and text, espeak-ng voices),
so the page needs no stock photos. Run from the frontend folder:

    python3 lab2-tools/make_media.py

Needs: Pillow, ffmpeg and espeak-ng.
"""
import os
import subprocess
import tempfile
import wave

from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "kitchen-guide", "media")
FONT = "/usr/share/fonts/opentype/inter/Inter-Regular.otf"
BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"

LIGHT = dict(bg="#f7f5f0", wall="#ebe4d8", shelf="#8a7660", box="#fffaf1", ink="#29251f",
             muted="#6b5f52", red="#b42318", redbg="#fde8e6", amber="#b54708", green="#2f6b3a")
DARK = dict(bg="#1c1714", wall="#2a221c", shelf="#a18b70", box="#3a3029", ink="#f3ece2",
            muted="#c9bba9", red="#ff8a7a", redbg="#4a1f1a", amber="#f5b25a", green="#8fd19e")


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def tub(d, x, y, w, h, label, date, c, s, urgent=False):
    """One storage tub with a use-by label."""
    d.rounded_rectangle([x, y, x + w, y + h], radius=10 * s,
                        fill=c["redbg"] if urgent else c["box"],
                        outline=c["red"] if urgent else c["shelf"], width=(4 if urgent else 2) * s)
    d.text((x + 12 * s, y + 10 * s), label, font=font(17 * s, True), fill=c["ink"])
    d.text((x + 12 * s, y + 34 * s), date, font=font(14 * s), fill=c["red"] if urgent else c["muted"])


def shelf_wide(c, s):
    """Desktop: the whole walk-in fridge, three shelves."""
    W, H = 1200 * s, 520 * s
    im = Image.new("RGB", (W, H), c["bg"])
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([20 * s, 20 * s, W - 20 * s, H - 20 * s], radius=24 * s, fill=c["wall"])
    d.text((50 * s, 40 * s), "Walk-in fridge: shelf map", font=font(28 * s, True), fill=c["ink"])
    d.text((50 * s, 80 * s), "Oldest stock at the front of the top shelf. New deliveries go behind.",
           font=font(17 * s), fill=c["muted"])
    rows = [
        ("Top shelf: USE FIRST", [("Paneer 6 kg", "Use by today", True), ("Coriander 2 kg", "Tomorrow", True),
                                  ("Curd 10 kg", "In 2 days", False)]),
        ("Middle shelf: produce", [("Tomatoes 18 kg", "In 3 days", False), ("Onions 25 kg", "In 9 days", False),
                                   ("Lemons 3 kg", "In 6 days", False)]),
        ("Bottom shelf: raw meat", [("Chicken 8 kg", "In 4 days", False), ("Mutton 4 kg", "In 5 days", False)]),
    ]
    y = 130 * s
    for title, tubs in rows:
        d.text((50 * s, y), title, font=font(16 * s, True), fill=c["red"] if "FIRST" in title else c["ink"])
        x = 300 * s
        for label, date, urgent in tubs:
            tub(d, x, y - 8 * s, 260 * s, 64 * s, label, date, c, s, urgent)
            x += 285 * s
        d.rectangle([50 * s, y + 66 * s, W - 50 * s, y + 74 * s], fill=c["shelf"])
        y += 120 * s
    # FIFO arrow
    d.line([1150 * s, 140 * s, 1150 * s, 440 * s], fill=c["muted"], width=3 * s)
    d.polygon([(1140 * s, 160 * s), (1160 * s, 160 * s), (1150 * s, 135 * s)], fill=c["muted"])
    return im


def shelf_close(c, s):
    """Phone: a square close-up of only the Use First tub row (art direction, not a smaller copy)."""
    W = H = 640 * s
    im = Image.new("RGB", (W, H), c["bg"])
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([16 * s, 16 * s, W - 16 * s, H - 16 * s], radius=28 * s, fill=c["wall"])
    d.text((44 * s, 44 * s), "USE FIRST bin", font=font(40 * s, True), fill=c["red"])
    d.text((44 * s, 100 * s), "Top shelf, front of the walk-in fridge", font=font(22 * s), fill=c["muted"])
    items = [("Paneer 6 kg", "Use by today", True), ("Coriander 2 kg", "Use by tomorrow", True),
             ("Curd 10 kg", "In 2 days", False)]
    y = 160 * s
    for label, date, urgent in items:
        d.rounded_rectangle([44 * s, y, W - 44 * s, y + 120 * s], radius=16 * s,
                            fill=c["redbg"] if urgent else c["box"],
                            outline=c["red"] if urgent else c["shelf"], width=(6 if urgent else 3) * s)
        d.text((72 * s, y + 22 * s), label, font=font(34 * s, True), fill=c["ink"])
        d.text((72 * s, y + 70 * s), date, font=font(26 * s), fill=c["red"] if urgent else c["muted"])
        y += 140 * s
    return im


def save_pair(make, name, c):
    big = make(c, 2)
    big.save(os.path.join(OUT, f"{name}@2x.webp"), quality=80)
    small = big.resize((big.width // 2, big.height // 2), Image.LANCZOS)
    small.save(os.path.join(OUT, f"{name}.webp"), quality=82)
    return small


# ---------- video ----------
LINES = [
    ("Chef Asha", "Morning Ravi. Before prep starts, let's check the walk-in fridge.",
     "Morning check", "Open Saveori. Look at Use first today."),
    ("Ravi", "Sure. Saveori says the paneer and yesterday's dal need attention.",
     "What needs attention", "Paneer: use today.  Dal makhani: past its date."),
    ("Chef Asha", "First in, first out. Read every use-by label. Oldest at the front.",
     "First in, first out", "Read every label. Oldest stock goes to the front."),
    ("Ravi", "I'll move today's items to the top shelf, in the red use first bin.",
     "Top shelf = USE FIRST", "Today's items go in the red bin, front of the top shelf."),
    ("Chef Asha", "Paneer goes into today's special, paneer tikka. Coriander becomes chutney.",
     "Cook it today", "Paneer tikka special.  Coriander chutney."),
    ("Ravi", "The dal is past its date, so I'll log it as waste. We never serve it.",
     "Expired? Never serve it", "Log it as waste in Saveori. Bin it safely."),
    ("Chef Asha", "Anything good that we can't use, set aside for the food bank pickup before four.",
     "Donate, don't waste", "Good surplus goes to the food bank before 4 pm."),
    ("Ravi", "Done. I'll tick each item in Saveori, and print the sheet for the shift.",
     "Tick it and print it", "Mark items used. Print the use-first sheet (Ctrl + P)."),
]
VOICE = {"Chef Asha": "en-gb+f3", "Ravi": "en-gb+m3"}


def slide(i, speaker, heading, sub, c=LIGHT):
    W, H = 960, 540
    im = Image.new("RGB", (W, H), c["wall"])
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 56], fill="#30261E")
    d.text((24, 14), "saveori  ·  Kitchen guide", font=font(22, True), fill="#f3ece2")
    d.text((W - 150, 16), f"Step {i + 1} of {len(LINES)}", font=font(18), fill="#d2b58c")
    # little fridge drawing on the right
    d.rounded_rectangle([600, 100, 900, 470], radius=16, fill=c["box"], outline=c["shelf"], width=4)
    for k, yy in enumerate((200, 300, 400)):
        d.rectangle([615, yy, 885, yy + 8], fill=c["shelf"])
        urgent = k == 0 and i in (1, 3, 4)
        d.rounded_rectangle([630, yy - 60, 730, yy - 6], radius=8,
                            fill=c["redbg"] if urgent else "#ffffff", outline=c["red"] if urgent else c["shelf"],
                            width=3)
        d.rounded_rectangle([750, yy - 60, 860, yy - 6], radius=8, fill="#ffffff", outline=c["shelf"], width=2)
    if i == 5:
        d.line([620, 110, 880, 460], fill=c["red"], width=10)
    d.text((48, 120), heading, font=font(42, True), fill=c["ink"])
    # wrap sub text
    words, line, y = sub.split(), "", 200
    for w in words:
        test = (line + " " + w).strip()
        if d.textlength(test, font=font(26)) > 520:
            d.text((48, y), line, font=font(26), fill=c["muted"])
            line, y = w, y + 38
        else:
            line = test
    d.text((48, y), line, font=font(26), fill=c["muted"])
    d.text((48, 440), f"Speaking: {speaker}", font=font(18), fill=c["muted"])
    return im


def ts(t):
    h, rem = divmod(t, 3600)
    m, sec = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{sec:06.3f}"


def make_video():
    tmp = tempfile.mkdtemp()
    t, cues, concat = 0.5, [], []
    gap = 0.6
    for i, (speaker, text, heading, sub) in enumerate(LINES):
        wav = os.path.join(tmp, f"l{i}.wav")
        subprocess.run(["espeak-ng", "-v", VOICE[speaker], "-s", "150", "-w", wav, text], check=True)
        with wave.open(wav) as w:
            dur = w.getnframes() / w.getframerate()
        cues.append((t, t + dur, speaker, text))
        png = os.path.join(tmp, f"s{i}.png")
        slide(i, speaker, heading, sub).save(png)
        if i == 0:
            slide(i, speaker, heading, sub).save(os.path.join(OUT, "fifo-poster.jpg"), quality=78)
        seg = dur + gap + (0.5 if i == 0 else 0)
        concat.append((png, seg, wav, 0.5 if i == 0 else 0))
        t += dur + gap
    # audio track: each line placed at its start time
    inputs, filters = [], []
    for n, (_, _, wav, _) in enumerate(concat):
        inputs += ["-i", wav]
        filters.append(f"[{n}:a]adelay={int(cues[n][0] * 1000)}|{int(cues[n][0] * 1000)}[a{n}]")
    mix = "".join(f"[a{n}]" for n in range(len(concat)))
    audio = os.path.join(tmp, "voice.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex",
                    ";".join(filters) + f";{mix}amix=inputs={len(concat)}:normalize=0[out]",
                    "-map", "[out]", audio], check=True)
    listfile = os.path.join(tmp, "list.txt")
    with open(listfile, "w") as f:
        for png, seg, _, _ in concat:
            f.write(f"file '{png}'\nduration {seg:.3f}\n")
        f.write(f"file '{concat[-1][0]}'\n")
    common = ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listfile, "-i", audio,
              "-vf", "fps=12,format=yuv420p", "-shortest"]
    subprocess.run(common + ["-c:v", "libvpx-vp9", "-b:v", "180k", "-c:a", "libopus", "-b:a", "40k",
                             os.path.join(OUT, "fifo-check.webm")], check=True)
    subprocess.run(common + ["-c:v", "libx264", "-crf", "30", "-preset", "slow", "-c:a", "aac", "-b:a", "48k",
                             "-movflags", "+faststart", os.path.join(OUT, "fifo-check.mp4")], check=True)
    with open(os.path.join(OUT, "fifo-check.en.vtt"), "w") as f:
        f.write("WEBVTT\nKind: captions\nLanguage: en\n\n"
                "NOTE Written for the Saveori Kitchen guide. Two speakers: Chef Asha and Ravi (store manager).\n\n")
        for n, (a, b, speaker, text) in enumerate(cues, 1):
            f.write(f"{n}\n{ts(a)} --> {ts(b + 0.3)}\n<v {speaker}>{text}</v>\n\n")
    print("video length", round(t, 1), "s")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    save_pair(shelf_wide, "shelf-wide", LIGHT)
    save_pair(shelf_wide, "shelf-wide-dark", DARK)
    save_pair(shelf_close, "shelf-close", LIGHT)
    save_pair(shelf_close, "shelf-close-dark", DARK)
    make_video()
