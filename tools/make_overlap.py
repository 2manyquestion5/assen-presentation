"""Make data/overlap.json from data/needs.json.

Every land-cover dot that fits at least one species is described by two things:
  - how well it fits each habitat profile (none, medium, high);
  - for which species it is part of a home (a core area or a stepping stone).
Dots with similar descriptions sit close together in a 3D cloud (UMAP), so places
that serve the same species gather, and places that are home to many species
form their own group: the hubs. Each dot also gets its count: for how many
species it is part of a home.

Run it again whenever needs.json changes:
    python tools/make_overlap.py
Needs: numpy, scikit-learn, umap-learn.
"""
import json, pathlib, numpy
from sklearn.neighbors import NearestNeighbors
import umap

HERE = pathlib.Path(__file__).resolve().parent.parent / "data"
N = json.loads((HERE / "needs.json").read_text())
habitats = N["habitats"]
fit = numpy.stack([numpy.frombuffer(N["rating"][h].encode(), numpy.uint8) - 48 for h in habitats], 1)   # 0, 1 medium, 2 high
fit = numpy.where(fit == 2, 1.0, numpy.where(fit == 1, .55, 0.0))
core, step = numpy.array(N["core"]), numpy.array(N["step"])
species = N["species"]
home = numpy.zeros((len(core), len(species)))
for k, sp in enumerate(species):
    h = habitats.index(sp["habitat"])
    home[:, k] = (((core | step) >> k) & 1) * (fit[:, h] > 0)            # part of a home, on land that fits it
count = home.sum(1).astype(int)

use = numpy.where(fit.sum(1) > 0)[0]                                      # only dots that fit at least one species
feat = numpy.hstack([fit[use], home[use] * .8])
rng = numpy.random.default_rng(5)
pick = rng.choice(len(use), size=min(12000, len(use)), replace=False)
emb = umap.UMAP(n_components=3, n_neighbors=60, min_dist=.5, spread=1.2, random_state=5).fit_transform(feat[pick])
_, idx = NearestNeighbors(n_neighbors=5).fit(feat[pick]).kneighbors(feat)
E = emb[idx].mean(1) + rng.normal(0, .08, (len(use), 3))
E[pick] = emb
lo, hi = numpy.percentile(E, 1, 0), numpy.percentile(E, 99, 0)
E = numpy.clip((E - (lo + hi) / 2) / ((hi - lo).max() / 2) * 100, -115, 115)
E = E + rng.normal(0, 4, E.shape)        # many dots share one description: spread each clump into a soft cluster

for c in range(count.max() + 1):
    print(f"home to {c:2d} species: {numpy.sum(count[use] == c):6d} dots")
out = {"note": "Made by tools/make_overlap.py. use: dot indices (landcover.json order) in the cloud; pos: x,y,z per used dot; count: per dot, for how many species it is part of a home.",
       "use": use.tolist(), "pos": numpy.round(E).astype(int).ravel().tolist(),
       "count": "".join(format(min(c, 35), "x") if c < 16 else "f" for c in count)}
(HERE / "overlap.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote", HERE / "overlap.json", round((HERE / "overlap.json").stat().st_size / 1e6, 2), "MB")
