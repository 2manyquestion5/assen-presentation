// The story file: everything in the presentation that is a choice, not data.
// Scene order, the words on screen, colours, short names. The numbers are
// never written here: they are read from data/harvest.json, which
// naturebase's export (later: its publish) writes.

window.STORY = {
  title: "What is the ecological structure of Assen?",

  // The catalogue's own groups, as continents on the planet. The group of
  // each dataset comes from the data (harvest.json); only names and colours
  // are chosen here. Listed in the order they appear in the side panel.
  groups: [
    { id: "zones",       label: "Land and nature", colour: "#8cc98a" },
    { id: "bottlenecks", label: "Barriers",        colour: "#f0b36a" },
    { id: "species",     label: "Species",         colour: "#d7b8f0" },
    { id: "qualities",   label: "Qualities",       colour: "#6aaee6" },
    { id: "plans",       label: "Plans",           colour: "#e8a0b4" },
    { id: "boundary",    label: "Boundaries",      colour: "#9aa6b4" },
  ],

  // Short names for the side panel, so it stays calm.
  shortNames: {
    assen_boundary: "Municipal boundary", assen_neighbourhoods: "Neighbourhoods",
    assen_green_objects: "Green objects", assen_monumental_trees: "Monumental trees",
    assen_invasive_land_plants: "Invasive plants", assen_water_level_zones: "Water level areas",
    assen_cultural_landscape: "Cultural landscape", bgt_vegetated_terrain: "Vegetation (BGT)",
    bgt_road_parts: "Road surfaces (BGT)", bgt_water_parts: "Water surfaces (BGT)",
    bgt_buildings: "Buildings (BGT)", bgt_unvegetated_terrain: "Open ground (BGT)",
    natura2000_areas: "Natura 2000", drenthe_nature_network_2020: "Nature network 2020",
    drenthe_nature_network_2024: "Nature network 2024", drenthe_nature_network_2027: "Nature network 2027",
    rivm_green_percentage_neighbourhood: "Green per neighbourhood", rivm_green_map_10m: "Green map, 10 m",
    eu_habitat_species: "Habitats Directive species", eu_bird_species: "Birds Directive species",
    eu_invasive_species: "Invasive species (EU)", assen_green_structure_2013: "Green structure 2013",
    assen_trees: "Trees", assen_tree_inspections_2025: "Tree inspections",
    assen_heat_stress: "Heat stress", assen_traffic_counts_2018: "Traffic counts",
    assen_kloosterakker_plan: "Kloosterakker plan", gbif_observations: "Wildlife sightings (GBIF)",
    krw_water_bodies: "Water bodies (KRW)", waterboard_weirs: "Weirs", waterboard_pumping_stations: "Pumping stations",
    waterboard_culverts: "Culverts", waterboard_fish_passages: "Fish passages",
    wkd_built_up_area: "Built-up area", wkd_road_category: "Road categories", wkd_road_width: "Road widths",
    drenthe_fauna_bottlenecks: "Fauna bottlenecks", mjpo_measures: "Wildlife measures (MJPO)",
    drenthe_n2k_wildlife_tunnels: "Wildlife tunnels",
  },

  // Data never collected: distant planets, too far for the question to pull,
  // tinted toward the group they would join. No labels.
  distant: [
    { ids: ["aerial_photos_colour", "aerial_photos_infrared", "aerial_photos_infrared_hunze_en_aas"], tint: "zones" },
    { ids: ["assen_watercourses"], tint: "zones" },
    { ids: ["drenthe_nature_network_2022"], tint: "zones" },
    { ids: ["inaturalist_team_export"], tint: "species" },
    { ids: ["assen_invasive_sightings"], tint: "bottlenecks" },
  ],

  // Land use for the map of slide 2: the classes of the export's land-cover
  // dots, in the order of the panel, with calm colours.
  landuse: [
    { id: "farmland",     label: "Farmland",           colour: "#d9b25f" },
    { id: "public_green", label: "Town green",         colour: "#a59fc6" },
    { id: "forest",       label: "Forest",             colour: "#5fae74" },
    { id: "nature",       label: "Nature",             colour: "#6cc4b0" },
    { id: "built",        label: "Buildings",          colour: "#8a93a6" },
    { id: "road",         label: "Roads",              colour: "#5d6878" },
    { id: "water",        label: "Water",              colour: "#5b9fd8" },
    { id: "other",        label: "Yards and paving",   colour: "#34424f" },
  ],

  // Kinds of landscape for slides 4 and 5. The kinds and their names come from
  // data/landscape.json (tools/make_landscape.py); only the colours are chosen
  // here. A kind not listed gets a colour from `spare`.
  kinds: {
    "Open farmland":    "#e3c26a",
    "Farmland edges":   "#c98a5a",
    "Town":             "#8f9bb3",
    "Green suburbs":    "#b49ee0",
    "Woods":            "#3f9a5c",
    "Nature and woods": "#a5cf7c",
    "Open nature":      "#5fc9c0",
  },
  spare: ["#e8a0b4", "#6aaee6", "#f0b36a"],

  // Slides 6 and 7: the species, in the legend's order, with short names.
  // Which habitat each one needs comes from data/needs.json (tools/make_needs.py).
  species: [
    { id: "pollinators",        label: "Pollinators" },
    { id: "speckled_wood",      label: "Speckled wood" },
    { id: "red_squirrel",       label: "Red squirrel" },
    { id: "spotted_flycatcher", label: "Spotted flycatcher" },
    { id: "badger",             label: "Badger" },
    { id: "water_shrew",        label: "Water shrew" },
    { id: "tree_frog",          label: "Tree frog" },
    { id: "grass_snake",        label: "Grass snake" },
    { id: "great_reed_warbler", label: "Great reed warbler" },
    { id: "bittern",            label: "Bittern" },
    { id: "yellowhammer",       label: "Yellowhammer" },
    { id: "lapwing",            label: "Lapwing" },
  ],
  // Habitat profiles: the colour a species' land lights up in, and a plain name.
  habitats: {
    woodland:       { label: "woodland",           colour: "#7fd18b" },
    wetland:        { label: "wetland",            colour: "#5fd0e0" },
    water_edge:     { label: "water edges",        colour: "#7aa8ff" },
    flowering_open: { label: "flowering grassland", colour: "#f2a7d0" },
    open_fields:    { label: "open fields",        colour: "#f0cc6a" },
  },
  // With no species lit, slides 6 and 7 move through these, a few seconds each.
  cycle: ["tree_frog", "red_squirrel", "lapwing", "pollinators"],
  cycleSeconds: 6,

  // Slide 9: the GES map. Areas colour the dots; lines and points are drawn on
  // top. Listed in the legend's order. Which dot lies where comes from data/ges.json.
  ges: [
    { id: "core_green",                   kind: "area",  label: "Core area, green",         colour: "#5fbf78", note: "homes of several species" },
    { id: "core_water",                   kind: "area",  label: "Core area, water",         colour: "#5b9fd8", note: "water homes" },
    { id: "core_water",                   kind: "line",  label: "Waterways, core",          colour: "#5b9fd8", note: "streams and canals as core" },
    { id: "connection_green",             kind: "area",  label: "Green connection",         colour: "#7f9a6e", note: "connections that already work" },
    { id: "connection_develop_primary",   kind: "area",  label: "Connection to develop",    colour: "#f0b36a", note: "main links to make" },
    { id: "connection_develop_secondary", kind: "area",  label: "Connection to strengthen", colour: "#e8cf9a", note: "links to improve" },
    { id: "area_develop",                 kind: "area",  label: "Area to develop",          colour: "#e8a0b4", note: "room to grow a home" },
    { id: "meadow_arable_birds",          kind: "area",  label: "Meadow and farmland birds", colour: "#c9b26a", note: "open landscape" },
    { id: "connection_missing",           kind: "line",  label: "Missing connection",       colour: "#f08a6a", note: "where animals can't get through" },
    { id: "bottleneck_solve",             kind: "point", label: "Bottleneck to solve",      colour: "#ff9f6a", note: "a road or gap in the way" },
    { id: "crossing_solved",              kind: "point", label: "Crossing already solved",  colour: "#9be0a8", note: "tunnels, passages" },
  ],

  // The scenes, in order. Each scene is one main movement.
  // Keys while presenting: right/left arrow to move, 1–8 to light one row of
  // the legend everywhere on screen, 0 or Escape to light everything again.
  scenes: [
    { id: "question-pulls", seconds: 30, panelTitle: "Collected" },
    { id: "assen-appears",  seconds: 26, panelTitle: "Land use" },
    { id: "how-much",       seconds: 13, panelTitle: "Land use, how much",
      panelNote: "Inner ring: Assen. Outer ring: the land around it, out to the last dashed ring." },
    { id: "what-kind",      seconds: 16, panelTitle: "Kinds of landscape",
      panelNote: "Every dot sits close to dots with similar surroundings (all land use within about 300 m)." },
    { id: "kinds-on-map",   seconds: 14, panelTitle: "Kinds of landscape" },
    { id: "needs",          seconds: 9,  panelTitle: "What each species needs",
      panelNote: "Lit: the land that fits this species' needs. Brighter: a better fit. Press a number, or click a name, to choose one." },
    { id: "homes",          seconds: 8,  panelTitle: "Where each species lives",
      panelNote: "Lifted: suitable land inside core areas and stepping stones. Below, faint: land that fits but is too small or scattered to be a home." },
    { id: "network",        seconds: 10, panelTitle: "How each species moves",
      panelNote: "Light travels between homes where the species can make the trip. Where it can't, the light stops at a warm point: the bottleneck." },
    { id: "answer",         seconds: 15, panelTitle: "The ecological structure",
      panelNote: "All species together: where their homes and routes overlap, and what is missing." },
  ],
};
