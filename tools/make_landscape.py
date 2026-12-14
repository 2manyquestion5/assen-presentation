"""Make data/landscape.json from data/landcover.json.

Every land-cover dot (inside Assen and around it) is described by its
surroundings: the share of each land-use class within about 300 m. Dots with
similar surroundings are "the same kind of landscape". This script gives
each dot:
  - a place in a 3D cloud (UMAP), where similar dots sit close together;
  - a kind of landscape (KMeans), with a name made from its main classes.

Run it again whenever landcover.json changes:
    python tools/make_landscape.py
Needs: numpy, scipy, scikit-learn, umap-learn.
"""
import json, pathlib, numpy
from scipy.ndimage import uniform_filter
from sklearn.cluster import KMeans
from sklearn.neighbors import NearestNeighbors
import umap

HERE = pathlib.Path(__file__).resolve().parent.parent / "data"
L = json.loads((HERE / "landcover.json").read_text())
CL = L["classes"]
KINDS = 7          # how many kinds of landscape
SAMPLE = 12000     # dots used to fit the cloud; the rest are placed by their neighbours
CELL = 40          # raster cell in metres (the finest grid)
WINDOW = 15        # 15 cells of 40 m: surroundings of about 300 m each way

# ---- all dots, in the same order as landcover.json (grid by grid)
dots = []
for g in L["grids"]:
    d = numpy.array(g["dots"]).reshape(-1, 3)
    dots.append(numpy.column_stack([d, numpy.full(len(d), g["spacing_m"])]))
dots = numpy.vstack(dots)
X, Y, K, S = dots.T
n = len(dots)

# ---- one 40 m raster: a 120 m dot fills the 3 x 3 cells it stands for
x0, y0 = X.min() - 2 * CELL, Y.min() - 2 * CELL
ix = numpy.round((X - x0) / CELL).astype(int)
iy = numpy.round((Y - y0) / CELL).astype(int)
grid = numpy.zeros((iy.max() + 3, ix.max() + 3, len(CL)))
for i in range(n):
    r = int(S[i] // CELL) // 2
    grid[iy[i] - r:iy[i] + r + 1, ix[i] - r:ix[i] + r + 1, K[i]] += 1

# ---- surroundings: class shares in the window around each dot
nb = numpy.stack([uniform_filter(grid[:, :, k], size=WINDOW, mode="constant") for k in range(len(CL))], -1)
F = nb[iy, ix]
F = F / (F.sum(1, keepdims=True) + 1e-9)
feat = numpy.sqrt(numpy.clip(F, 0, 1))   # surroundings only; the square root keeps small shares (water, nature) noticeable

# ---- the cloud: fit on a sample, place every other dot among its nearest sampled neighbours
rng = numpy.random.default_rng(3)
pick = rng.choice(n, size=min(SAMPLE, n), replace=False)
emb = umap.UMAP(n_components=3, n_neighbors=80, min_dist=0.8, spread=1.2, random_state=3).fit_transform(feat[pick])
nn = NearestNeighbors(n_neighbors=5).fit(feat[pick])
_, idx = nn.kneighbors(feat)
E = emb[idx].mean(1) + rng.normal(0, 0.06, (n, 3))
E[pick] = emb
lo, hi = numpy.percentile(E, 1, 0), numpy.percentile(E, 99, 0)
E = E - (lo + hi) / 2                                       # centre the cloud on its middle
E = numpy.clip(E / ((hi - lo).max() / 2) * 100, -115, 115)  # about 200 units across

# ---- kinds of landscape, named after their main classes
NAMES = {"water": "water", "built": "buildings", "road": "roads", "forest": "forest",
         "nature": "nature", "farmland": "farmland", "public_green": "town green", "other": "yards and paving"}
km = KMeans(KINDS, n_init=10, random_state=1).fit(F)
order = numpy.argsort(-numpy.bincount(km.labels_, minlength=KINDS))   # largest kind first
remap = numpy.empty(KINDS, int); remap[order] = numpy.arange(KINDS)
def name(c):
    """A plain name for a kind, from its class shares (c: share per class)."""
    s = dict(zip(CL, c))
    top = max(s, key=s.get)
    if s["built"] + s["road"] + s["other"] >= 0.5: return "Town"
    if top == "farmland": return "Open farmland" if s[top] >= 0.7 else "Farmland edges"
    if top == "public_green": return "Green suburbs"
    if top == "forest": return "Woods" if s[top] >= 0.5 else "Woods and fields"
    if top == "nature": return "Open nature" if s[top] >= 0.6 else "Nature and woods"
    if top == "water": return "Water"
    return NAMES[top].capitalize()

kinds, used = [], set()
for k in order:
    c = km.cluster_centers_[k]
    top = numpy.argsort(-c)
    label = name(c)
    while label in used: label += " (2)"
    used.add(label)
    kinds.append({"label": label, "shares": {CL[i]: round(float(c[i]), 3) for i in top if c[i] >= 0.05}})
    print(f"{label:40s} {numpy.sum(km.labels_ == k):6d} dots", kinds[-1]["shares"])

out = {"note": "Made by tools/make_landscape.py from landcover.json. One entry per land-cover dot, in its order.",
       "kinds": kinds,
       "kind": remap[km.labels_].tolist(),
       "pos": numpy.round(E).astype(int).ravel().tolist()}
(HERE / "landscape.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote", HERE / "landscape.json", n, "dots")
