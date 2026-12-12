"""Split the fist-counting animation (media/art/fist-count-reference.gif) into theme-coloured masks for the app:
lN = bright outlines (the kid), fN = the gold fist, dN = dim layer (horizon, tree line, ghost fists, sight line).
Each mask is an LA PNG (white, alpha = strength). Prints each frame's fist centre/top and the horizon row."""
import sys, json, numpy as np, cv2
from PIL import Image, ImageSequence
src, out, size = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 600
fr = [np.array(f.convert('RGB')) for f in ImageSequence.Iterator(Image.open(src))]
BG = 0.16
info = []
for k, f in enumerate(fr):
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV).astype(float)
    H, S, V = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    yel = (H > 30) & (H < 75) & (S > 0.3) & (V > 0.28)
    yel = cv2.morphologyEx(yel.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    yel = cv2.dilate(yel, np.ones((3, 3), np.uint8)) > 0
    bright = (V > 0.8) & (S < 0.25)
    n, lab, st, _ = cv2.connectedComponentsWithStats(bright.astype(np.uint8), 8)
    keep = np.zeros(V.shape, bool)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 60: keep |= lab == i
    keep = cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    inten = np.clip((V - BG) / (1 - BG), 0, 1)
    la = np.where(keep & ~yel, inten, 0)
    fa = np.where(yel, np.clip((V - BG) / 0.6, 0, 1), 0)
    da = np.where(~keep & ~yel & (V > BG + 0.06), np.clip((V - BG) / 0.5, 0, 1), 0)
    ys, xs = np.nonzero(fa > 0.5)
    sc = size / f.shape[1]
    info.append([round(float(xs.mean()) * sc, 1), int(ys.min() * sc)])
    for name, a in (('l', la), ('f', fa), ('d', da)):
        a = cv2.resize((a * 255).astype(np.uint8), (size, size), interpolation=cv2.INTER_AREA)
        img = np.zeros((size, size, 2), np.uint8); img[..., 0] = 255; img[..., 1] = a
        Image.fromarray(img, 'LA').save(f'{out}/{name}{k}.png', optimize=True)
# horizon: the longest bright-ish row on the right side of frame 0
f = fr[0]; V = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)[..., 2] / 255
w = f.shape[1]; rows = (V[:, int(w * 0.75):] > 0.45).sum(1); hy = int(np.argmax(rows))
print(json.dumps({'fist': info, 'horizon': round(hy * size / w, 1), 'size': size}))
