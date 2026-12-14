"""Make data/ges.json from the naturebase export (presentation-data folder).

Four parts:
  homes:   per species, its homes (core areas and stepping stones) as one point
           each, with the area it stands for: [x, y, hectares, core?, place id].
  network: per species, its trips between homes: [place a, place b, state, stuck],
           where stuck is the bottleneck [x, y] of a trip that does not work.
  ges:     the GES map. For every land-cover dot (same order as data/landcover.json)
           the GES area it lies in (first in the priority order below). Connections
           the analysis draws as long narrow bands are turned into one thin
           centreline each, so the map shows them as lines, not as wide strips.
           Plus the line and point categories of the municipality.
  totals:  the GES map's own totals inside the municipality, from its latest run.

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

# ---- homes: one point per core area or stepping stone, per species
homes = {}
for f in load("nodes.geojson"):
    p = f["properties"]
    if p.get("role") not in ("core", "stepping_stone"): continue
    x, y = f["geometry"]["coordinates"][:2]
    homes.setdefault(p["profile"], []).append(
        [int(round(x)), int(round(y)), round(float(p.get("effective_ha") or 0), 1),
         1 if p["role"] == "core" else 0, int(p["place_id"])])

# ---- network: trips between homes, by the homes' place ids
stuck = {}
for f in load("bottlenecks.geojson"):
    p = f["properties"]
    if p.get("link_id") is not None and f["geometry"]["type"] == "Point":
        stuck.setdefault(int(p["link_id"]), flat([f["geometry"]["coordinates"]]))
network = {}
for f in load("links.geojson"):
    p = f["properties"]
    network.setdefault(p["profile"], []).append(
        [int(p["place_a"]), int(p["place_b"]), p["state"], stuck.get(int(p["link_id"]))])
for sid in sorted(homes):
    links = network.get(sid, [])
    print(f"{sid:20s} {len(homes[sid]):4d} homes {sum(l[2] == 'linked' for l in links):4d} trips work {sum(l[2] != 'linked' for l in links):4d} stuck")

# ---- GES map
AREAS = ["core_water", "core_green", "connection_develop_primary", "connection_develop_secondary",
         "area_develop", "connection_green", "meadow_arable_birds"]      # priority: first wins
BANDS = {"connection_green", "connection_develop_primary", "connection_develop_secondary"}
LINES = ["core_water", "connection_missing", *sorted(BANDS)]
POINTS = ["bottleneck_solve", "crossing_solved"]
feats = load("ges_map.geojson")

def centreline(g):
    """The middle line of a long narrow band, or None if the shape is not one."""
    box = shapely.minimum_rotated_rectangle(g)
    c = list(box.exterior.coords)[:4]
    e = [shapely.geometry.LineString([c[i], c[(i + 1) % 4]]) for i in range(4)]
    long_, short = (e[0], e[1]) if e[0].length >= e[1].length else (e[1], e[0])
    if short.length == 0 or long_.length / short.length < 2.5: return None
    mid = lambda s: s.interpolate(0.5, normalized=True).coords[0]
    other = e[(e.index(short) + 2) % 4]
    return [mid(short), mid(other)]

lines = {c: [] for c in LINES}; points = {c: [] for c in POINTS}
area_shapes = {c: [] for c in AREAS}
for f in feats:
    p = f["properties"]; c = p["category"]
    g = shapely.make_valid(shapely.geometry.shape(f["geometry"]))
    inside = bool(p.get("nb_inside"))
    polys = [q for q in shapely.get_parts(shapely.get_parts(g)) if q.geom_type == "Polygon"]   # repair can give mixed shapes: unpack twice
    if polys and c in AREAS:
        if c in BANDS:
            rest = []
            for part in polys:
                cl = centreline(part)
                if cl and inside: lines[c].append(flat(cl))
                elif not cl: rest.append(part)
            area_shapes[c] += rest
        else:
            area_shapes[c] += polys
    elif c in lines and "Line" in g.geom_type and inside:
        for part in getattr(g, "geoms", [g]):
            lines[c].append(flat(part.simplify(20).coords))
    elif c in points and inside:
        pts = [g] if g.geom_type == "Point" else list(getattr(g, "geoms", [])) if g.geom_type == "MultiPoint" else [g.centroid]
        for pt in pts: points[c] += flat([pt.coords[0]])

cat = numpy.full(n, -1)
dots = shapely.points(X, Y)
for k in reversed(range(len(AREAS))):
    shapes = area_shapes[AREAS[k]]
    if not shapes: continue
    hit, _ = shapely.STRtree(numpy.array(shapes, dtype=object)).query(dots, predicate="intersects")
    cat[numpy.unique(hit)] = k
for k, c in enumerate(AREAS): print(f"{c:30s} {numpy.sum(cat == k):6d} dots")
for c in LINES: print(f"{c:30s} {len(lines[c]):6d} lines")

# ---- totals inside the municipality, from the GES map's latest run
totals = {}
runs = json.loads((SRC / "runs.json").read_text()).get("ges_map_runs") or []
if runs:
    summary = json.loads(runs[0]["summary"]) if isinstance(runs[0]["summary"], str) else runs[0]["summary"]
    for c, v in summary.get("categories", {}).items():
        inside = v.get("inside", {})
        totals[c] = {"unit": v.get("unit"), "total": inside.get("total"), "rows": inside.get("rows"), "km": inside.get("km")}

out = {"note": "Made by tools/make_ges.py. cat: per dot in landcover.json order, index into areas, '-' for none.",
       "homes": homes, "network": network, "areas": AREAS,
       "cat": "".join("-" if c < 0 else str(c) for c in cat),
       "lines": lines, "points": points, "totals": totals}
(HERE / "ges.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote", HERE / "ges.json", round((HERE / "ges.json").stat().st_size / 1e6, 2), "MB")
