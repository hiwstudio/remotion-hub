"""Measure EVERY frame (diff, luma, saturation, global camera motion) and build timestamped contact sheets.
usage: py -I everyframe.py <video> <outdir>"""
import sys, csv, math
from pathlib import Path
import cv2, numpy as np

video, out = sys.argv[1], Path(sys.argv[2])
(out / "sheets").mkdir(parents=True, exist_ok=True)
cap = cv2.VideoCapture(video)
fps = cap.get(cv2.CAP_PROP_FPS)
SW, SH = 480, 206
COLS, ROWS, STEP = 4, 8, 10  # one tile every 10 frames = 3 per second

rows, tiles, sheet_n, prev, i = [], [], 0, None, 0

def flush():
    global tiles, sheet_n
    if not tiles: return
    while len(tiles) < COLS * ROWS: tiles.append(np.zeros((SH, SW, 3), np.uint8))
    grid = np.vstack([np.hstack(tiles[r * COLS:(r + 1) * COLS]) for r in range(ROWS)])
    sheet_n += 1
    cv2.imwrite(str(out / "sheets" / f"sheet_{sheet_n:02d}.jpg"), grid, [cv2.IMWRITE_JPEG_QUALITY, 82])
    tiles = []

while True:
    ok, f = cap.read()
    if not ok: break
    t = i / fps
    small = cv2.resize(f, (SW, SH), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    sat = float(cv2.cvtColor(small, cv2.COLOR_BGR2HSV)[:, :, 1].mean())
    diff = scale = dx = dy = rot = 0.0
    corr = 1.0
    if prev is not None:
        diff = float(cv2.absdiff(g, prev).mean())
        h1 = cv2.calcHist([prev], [0], None, [64], [0, 256]); h2 = cv2.calcHist([g], [0], None, [64], [0, 256])
        corr = float(cv2.compareHist(h1, h2, cv2.HISTCMP_CORREL))
        pts = cv2.goodFeaturesToTrack(prev, 200, 0.01, 7)
        if pts is not None and len(pts) >= 12:
            nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, pts, None)
            a, b = pts[st == 1], nxt[st == 1]
            if len(a) >= 12:
                M, inl = cv2.estimateAffinePartial2D(a, b)
                if M is not None and inl.sum() >= 10:
                    scale = math.hypot(M[0, 0], M[1, 0]) - 1
                    rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
                    # translation of the frame centre, in px at 480w
                    c = np.array([SW / 2, SH / 2, 1.0]); p = M @ c
                    dx, dy = float(p[0] - SW / 2), float(p[1] - SH / 2)
    rows.append((i, round(t, 3), round(diff, 3), round(corr, 4), round(float(g.mean()), 2),
                 round(sat, 2), round(scale, 5), round(dx, 3), round(dy, 3), round(rot, 3)))
    if i % STEP == 0:
        tile = small.copy()
        label = f"{int(t//60)}:{t%60:05.2f}"
        cv2.rectangle(tile, (0, 0), (84, 20), (0, 0, 0), -1)
        cv2.putText(tile, label, (4, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1, cv2.LINE_AA)
        cv2.rectangle(tile, (0, 0), (SW - 1, SH - 1), (0, 200, 255), 1)
        tiles.append(tile)
        if len(tiles) == COLS * ROWS: flush()
    prev = g
    i += 1
flush()
with open(out / "everyframe.csv", "w", newline="") as fh:
    w = csv.writer(fh)
    w.writerow("frame t diff histcorr luma sat scale dx dy rot".split()); w.writerows(rows)
print(f"frames measured: {i}  fps: {fps:.3f}  sheets: {sheet_n}")
