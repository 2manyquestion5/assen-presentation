"""Make data/needs.json from the naturebase export (presentation-data folder).

For every land-cover dot (same order as data/landcover.json) this works out:
  - per habitat profile: how well the place it lies in fits (0 no, 1 medium, 2 high);
  - per species: whether the dot lies in one of its core areas or stepping stones.
It also counts each species' core areas and stepping stones.

Run it again after a new export:
    python tools/make_needs.py path/to/presentation-data
Needs: numpy, shapely.
"""
import json, sys, pathlib, numpy, shapely, shapely.geometry

HERE = pathlib.Path(__file__).resolve().parent.parent / "data"
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "presentation-data")
L = json.loads((HERE / "landcover.json").read_text())
X, Y = [], []
for g in L["grids"]:
    d = numpy.array(g["dots"]).reshape(-1, 3)
    X.append(d[:, 0]); Y.append(d[:, 1])
X, Y = numpy.concatenate(X), numpy.concatenate(Y)
n = len(X)
pts = shapely.points(X, Y)

# ---- species with a habitat profile (the core species), in the export's order
prof = [p for p in json.loads((SRC / "profiles.json").read_text()) if p.get("kind") == "core" and p.get("habitat_profile")]
habitats = sorted({p["habitat_profile"] for p in prof})

# ---- habitat fit: which place each dot lies in, then that place's ratings
P = json.loads((SRC / "places.json").read_text())["columns"]
row = {pid: i for i, pid in enumerate(P["patch_id"])}
feats = json.loads((SRC / "places.geojson").read_text())["features"]
shapes = [shapely.geometry.shape(f["geometry"]) for f in feats]
pids = [f["properties"]["patch_id"] for f in feats]
dot_i, shape_i = shapely.STRtree(shapes).query(pts, predicate="within")
place_of = numpy.full(n, -1)
place_of[dot_i] = [row.get(pids[s], -1) for s in shape_i]
rating = {}
for h in habitats:
    hi = numpy.array(P.get(h + "_high", [0] * len(row)), bool)
    me = numpy.array(P.get(h + "_medium", [0] * len(row)), bool)
    r = numpy.zeros(n, int)
    ok = place_of >= 0
    r[ok] = numpy.where(hi[place_of[ok]], 2, numpy.where(me[place_of[ok]], 1, 0))
    rating[h] = "".join(map(str, r))
    print(f"{h:16s} high {numpy.sum(r == 2):6d}  medium {numpy.sum(r == 1):6d}  of {n} dots")

# ---- homes: core areas and stepping stones per species (bit k = species k)
core = numpy.zeros(n, int); step = numpy.zeros(n, int)
counts = {p["id"]: {"core": 0, "stepping_stone": 0} for p in prof}
index = {p["id"]: k for k, p in enumerate(prof)}
for f in json.loads((SRC / "core_areas.geojson").read_text())["features"]:
    pr = f["properties"]; sid = pr.get("profile")
    if sid not in index: continue
    geom = shapely.geometry.shape(f["geometry"])
    inside = shapely.contains_xy(geom, X, Y)
    bit = 1 << index[sid]
    if pr.get("role") == "core": core[inside] |= bit
    else: step[inside] |= bit
    counts[sid][pr.get("role", "core")] = counts[sid].get(pr.get("role", "core"), 0) + 1

out = {"note": "Made by tools/make_needs.py. Per dot, in landcover.json order.",
       "species": [{"id": p["id"], "title": p["title_en"], "habitat": p["habitat_profile"],
                    "core_areas": counts[p["id"]]["core"], "stepping_stones": counts[p["id"]]["stepping_stone"]} for p in prof],
       "habitats": habitats, "rating": rating,
       "core": core.tolist(), "step": step.tolist()}
(HERE / "needs.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote", HERE / "needs.json", round((HERE / "needs.json").stat().st_size / 1e6, 2), "MB")
