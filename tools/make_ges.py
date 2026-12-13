"""Make data/ges.json from the naturebase export (presentation-data folder).

Two parts:
  network: per species, its connections between homes (from, to, state) and,
           for a connection that does not work, where it gets stuck (its bottleneck);
  ges:     the GES map. For every land-cover dot (same order as data/landcover.json)
           the GES area category it lies in (first in the priority order below),
           plus the line categories (water, missing connections) and the point
           categories (bottlenecks to solve, crossings already solved).

Run it again after a new export:
    python tools/make_ges.py path/to/presentation-data
Needs: numpy, shapely.
"""
import json, sys, pathlib, numpy, shapely, shapely.geometry

HERE = pathlib.Path(__file__).resolve().parent.parent / "data"
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "presentation-data")
L = json.loads((HERE / "landcover.json").read_text())
X = numpy.concatenate([numpy.array(g["dots"]).reshape(-1, 3)[:, 0] for g in L["grids"]])
Y = numpy.concatenate([numpy.array(g["dots"]).reshape(-1, 3)[:, 1] for g in L["grids"]])
n = len(X)
load = lambda name: json.loads((SRC / name).read_text())["features"]
flat = lambda coords: [int(round(v)) for xy in coords for v in xy[:2]]

# ---- network: one entry per connection, grouped by species
stuck = {}
for f in load("bottlenecks.geojson"):
    p = f["properties"]
    if p.get("link_id") is not None and f["geometry"]["type"] == "Point":
        stuck.setdefault(int(p["link_id"]), flat([f["geometry"]["coordinates"]]))
network = {}
for f in load("links.geojson"):
    p = f["properties"]; c = f["geometry"]["coordinates"]
    if f["geometry"]["type"] == "MultiLineString": c = [xy for part in c for xy in part]
    network.setdefault(p["profile"], []).append(
        [*flat([c[0]]), *flat([c[-1]]), p["state"], stuck.get(int(p["link_id"]))])
for sid, links in network.items():
    print(f"{sid:20s} {sum(l[4] == 'linked' for l in links):4d} linked {sum(l[4] != 'linked' for l in links):4d} not")

# ---- GES map
AREAS = ["core_water", "core_green", "connection_develop_primary", "connection_develop_secondary",
         "area_develop", "connection_green", "meadow_arable_birds"]      # priority: first wins
LINES = ["core_water", "connection_missing"]
POINTS = ["bottleneck_solve", "crossing_solved"]
feats = load("ges_map.geojson")
cat = numpy.full(n, -1)
for k in reversed(range(len(AREAS))):
    polys = [shapely.geometry.shape(f["geometry"]) for f in feats
             if f["properties"]["category"] == AREAS[k] and "Polygon" in f["geometry"]["type"]]
    if not polys: continue
    polys = shapely.make_valid(numpy.array(polys, dtype=object))   # some shapes need repairing first
    dot_i, _ = shapely.STRtree(polys).query(shapely.points(X, Y), predicate="intersects")
    cat[numpy.unique(dot_i)] = k
lines = {c: [] for c in LINES}; points = {c: [] for c in POINTS}
for f in feats:
    c = f["properties"]["category"]; g = shapely.geometry.shape(f["geometry"])
    if not f["properties"].get("nb_inside"): continue      # lines and points: only those of the municipality
    if c in lines and "Line" in g.geom_type:
        for part in getattr(g, "geoms", [g]):
            lines[c].append(flat(part.simplify(20).coords))
    if c in points:
        pts = [g] if g.geom_type == "Point" else list(getattr(g, "geoms", [])) if g.geom_type == "MultiPoint" else [g.centroid]
        for pt in pts: points[c] += flat([pt.coords[0]])
for k, c in enumerate(AREAS): print(f"{c:30s} {numpy.sum(cat == k):6d} dots")

out = {"note": "Made by tools/make_ges.py. cat: per dot in landcover.json order, index into areas, '-' for none.",
       "network": network, "areas": AREAS,
       "cat": "".join("-" if c < 0 else str(c) for c in cat),
       "lines": lines, "points": points}
(HERE / "ges.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote", HERE / "ges.json", round((HERE / "ges.json").stat().st_size / 1e6, 2), "MB")
