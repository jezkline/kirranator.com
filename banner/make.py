"""kirranator typed-text banner, 1950x1300: the site background and the Unity store promo.

Reads the product list from banner/products.txt and writes:
  public/bg-loop.gif                          landing-page background
  public/bg-still.png                         reduced-motion fallback
  public/unity/kirranator-unity-banner.gif    Unity store assets...
  public/unity/kirranator-unity-banner.mp4
  public/unity/kirranator-unity-banner-static-<product>.png
  public/unity/kirranator-unity-banner.zip

Run from anywhere: python3 banner/make.py  (needs Pillow, and ffmpeg for the mp4).
The GitHub Action in .github/workflows/banner.yml runs this whenever products.txt changes.
"""
import random, re, shutil, subprocess, tempfile, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
UNITY = PUBLIC / "unity"
NAME = "kirranator-unity-banner"
FONT = str(PUBLIC / "soopafresh.woff2")

W, H = 1950, 1300
SS = 2  # supersample for clean edges
GREEN, WHITE = (0x84, 0xC5, 0x9D), (255, 255, 255)

L1, L2 = "kirranator", "modular dev systems"
PRODUCTS = [
    line.strip()
    for line in (ROOT / "banner" / "products.txt").read_text().splitlines()
    if line.strip() and not line.strip().startswith("#")
]
if not PRODUCTS:
    raise SystemExit("banner/products.txt has no products in it")

f1 = ImageFont.truetype(FONT, 330 * SS)
f2 = ImageFont.truetype(FONT, 118 * SS)
F3_SIZE = 104 * SS


def width(font, s):
    return font.getlength(s) if s else 0


# Left edge shared by all lines; block centered on the wordmark.
w1 = width(f1, L1)
left = (W * SS - w1) / 2
# Vertical rhythm (baselines), block centered visually.
asc1 = -f1.getbbox("k", anchor="ls")[1]
pill_h = 172 * SS
gap12, gap23 = 175 * SS, 95 * SS
block_h = asc1 + gap12 + gap23 + pill_h
top = (H * SS - block_h) / 2
base1 = top + asc1
base2 = base1 + gap12
pill_top = base2 + gap23
pad_x = 44 * SS
CURSOR_ROOM = 26 * SS
PILL_MAX = W * SS - 2 * left  # pill never runs past the wordmark's right edge


def pill_font(text):
    """Pill font for this product: the standard size, shrunk only if the name won't fit."""
    size = F3_SIZE
    while size > 40 * SS:
        f = ImageFont.truetype(FONT, size)
        if width(f, text) + 2 * pad_x + CURSOR_ROOM <= PILL_MAX:
            return f
        size -= 2 * SS
    raise SystemExit(f"product name too long for the banner: {text!r}")


F3 = {p: pill_font(p) for p in PRODUCTS}
shrunk = [p for p in PRODUCTS if F3[p].size != F3_SIZE]
if shrunk:
    print("shrank pill text to fit:", ", ".join(shrunk))


def render(n1, n2, prod, n3, cur, cur_on):
    im = Image.new("RGB", (W * SS, H * SS), GREEN)
    d = ImageDraw.Draw(im)
    s1, s2 = L1[:n1], L2[:n2]
    d.text((left, base1), s1, font=f1, fill=WHITE, anchor="ls")
    d.text((left, base2), s2, font=f2, fill=WHITE, anchor="ls")
    if prod is not None:
        f3 = F3[prod]
        t3 = prod[:n3]
        asc3 = -f3.getbbox("x", anchor="ls")[1]
        base3 = pill_top + pill_h / 2 + asc3 / 2 + 4 * SS
        pw = width(f3, t3) + 2 * pad_x + (CURSOR_ROOM if cur == 3 else 0)
        d.rounded_rectangle((left, pill_top, left + pw, pill_top + pill_h),
                            radius=pill_h / 2, fill=WHITE)
        d.text((left + pad_x, base3), t3, font=f3, fill=GREEN, anchor="ls")
    if cur_on:
        if cur == 1:
            x, b, h, w, c = left + width(f1, s1) + 18 * SS, base1, asc1 * 0.98, 30 * SS, WHITE
        elif cur == 2:
            x, b, h, w, c = left + width(f2, s2) + 12 * SS, base2, 98 * SS, 13 * SS, WHITE
        else:
            x, b, h, w, c = left + pad_x + width(f3, t3) + 10 * SS, base3, 88 * SS, 12 * SS, GREEN
        d.rectangle((x, b - h, x + w, b + 6 * SS), fill=c)
    return im.resize((W, H), Image.LANCZOS)


# ---- timeline: (state, ms); state = (n1, n2, product, n3, cursor_line, cursor_on)
rng = random.Random(7)
tl = []
A, B = len(L1), len(L2)


def hold(n1, n2, prod, n3, cur, ms):
    t, on = 0, True
    while t < ms:
        step = min(500, ms - t)
        tl.append(((n1, n2, prod, n3, cur, on), step))
        t += step
        on = not on


def jit(ms):
    return int(ms * rng.uniform(0.7, 1.35))


# 1. blinking cursor on empty canvas
hold(0, 0, None, 0, 1, 1000)
# 2. type wordmark
for i in range(1, A + 1):
    tl.append(((i, 0, None, 0, 1, True), jit(95)))
hold(A, 0, None, 0, 1, 500)
# 3. type tagline
for i in range(1, B + 1):
    tl.append(((A, i, None, 0, 2, True), jit(55)))
hold(A, B, None, 0, 2, 700)
# 4. products: type, hold, backspace
for pi, p in enumerate(PRODUCTS):
    tl.append(((A, B, p, 0, 3, True), 120))
    for i in range(1, len(p) + 1):
        tl.append(((A, B, p, i, 3, True), jit(70)))
    hold(A, B, p, len(p), 3, 2000)
    if pi < len(PRODUCTS) - 1:
        for i in range(len(p) - 1, -1, -1):
            tl.append(((A, B, p, i, 3, True), 35))
# 5. erase everything fast, then loop
p = PRODUCTS[-1]
for i in range(len(p) - 1, -1, -1):
    tl.append(((A, B, p, i, 3, True), 18))
for i in range(B - 1, -1, -1):
    tl.append(((A, i, None, 0, 2, True), 18))
for i in range(A - 1, -1, -1):
    tl.append(((i, 0, None, 0, 1, True), 30))

# merge consecutive identical states; GIF delays are 10ms units
merged = []
for st, ms in tl:
    if merged and merged[-1][0] == st:
        merged[-1][1] += ms
    else:
        merged.append([st, ms])

cache = {}
frames, durs = [], []
for st, ms in merged:
    if st not in cache:
        cache[st] = render(*st)
    frames.append(cache[st])
    durs.append(max(20, round(ms / 10) * 10))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def static(prod):
    return render(A, B, prod, len(prod), 3, False)


# fixed palette from a full frame with the widest pill so colors never shift between frames
widest = max(PRODUCTS, key=lambda p: width(F3[p], p))
pal = render(A, B, widest, len(widest), 3, True).quantize(colors=32, method=Image.MEDIANCUT)
q = [fr.quantize(palette=pal, dither=Image.Dither.NONE) for fr in frames]

UNITY.mkdir(parents=True, exist_ok=True)
gif = UNITY / f"{NAME}.gif"
q[0].save(gif, save_all=True, append_images=q[1:], duration=durs,
          loop=0, optimize=False, disposal=1)
shutil.copyfile(gif, PUBLIC / "bg-loop.gif")
static(widest).save(PUBLIC / "bg-still.png")

# one still per product; clear stills for products that were removed
for old in UNITY.glob(f"{NAME}-static-*.png"):
    old.unlink()
stills = []
for prod in PRODUCTS:
    path = UNITY / f"{NAME}-static-{slug(prod.split()[0])}.png"
    static(prod).save(path)
    stills.append(path)

# mp4 via ffmpeg concat
mp4 = UNITY / f"{NAME}.mp4"
with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    lines = []
    for i, (fr, ms) in enumerate(zip(frames, durs)):
        fr.save(tmp / f"{i:04d}.png")
        lines.append(f"file '{i:04d}.png'\nduration {ms / 1000:.3f}")
    lines.append(f"file '{len(frames) - 1:04d}.png'")
    (tmp / "frames.txt").write_text("\n".join(lines) + "\n")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
         "-i", str(tmp / "frames.txt"), "-r", "30", "-c:v", "libx264",
         "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", str(mp4)],
        check=True,
    )

# zip for the Unity store, fixed timestamps so it only changes when its contents do
zpath = UNITY / f"{NAME}.zip"
with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
    for f in [gif, mp4, *stills]:
        info = zipfile.ZipInfo(f"{NAME}/{f.name}", date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, f.read_bytes())

print(f"{len(PRODUCTS)} products ({', '.join(PRODUCTS)}), {len(frames)} frames, {sum(durs) / 1000}s")
