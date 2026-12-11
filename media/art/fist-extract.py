import sys, numpy as np, cv2
from PIL import Image, ImageSequence
src, out = sys.argv[1], sys.argv[2]
fr = [np.array(f.convert('RGB')) for f in ImageSequence.Iterator(Image.open(src))]
info = []
for k, f in enumerate(fr):
    hsv = cv2.cvtColor(f, cv2.COLOR_RGB2HSV).astype(float)
    H, S, V = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    bg = 0.2
    inten = np.clip((V - bg) / (1 - bg), 0, 1)
    yel = (H > 25) & (H < 70) & (S > 0.25) & (V > 0.3)
    yel = cv2.dilate(yel.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    # components of anything visible
    vis = (V > 0.27).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(vis, 8)
    line = np.zeros(V.shape, bool)
    for i in range(1, n):
        m = lab == i
        area = st[i, cv2.CC_STAT_AREA]
        mx = V[m].max()
        if mx < 0.72: continue            # faint: ghost fists
        if area < 40: continue            # stars
        line |= m
    line = cv2.dilate(line.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    la = np.where(line & ~yel, inten, 0)
    # fist alpha: yellowness strength
    fa = np.where(yel, np.clip((V - bg) / (1 - bg), 0, 1) * np.clip(S / 0.6, 0, 1) ** 0.5, 0)
    ys, xs = np.nonzero(fa > 0.4)
    info.append(dict(k=k, fx=float(xs.mean()), fy=float(ys.mean()), ftop=int(ys.min()), fw=int(xs.max() - xs.min()), fh=int(ys.max() - ys.min())))
    for name, a in (('l', la), ('f', fa)):
        img = np.zeros(V.shape + (2,), np.uint8); img[..., 0] = 255; img[..., 1] = (a * 255).astype(np.uint8)
        Image.fromarray(img, 'LA').save(f'{out}/{name}{k}.png', optimize=True)
import json; print(json.dumps(info))
# overall bbox of all layers
