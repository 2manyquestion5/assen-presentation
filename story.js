// The story file: everything in the presentation that is a choice, not data.
// Scene order, the words on screen, colours, short names.
//
// Numbers in the words are never typed here: write a token in curly brackets
// and the page fills it in from the data, so the text stays right after an
// update. Tokens:
//   {datasets} {records}               the collected datasets, all their records
//   {in.farmland} {out.farmland} ...   share of a land-cover class inside Assen / around it
//                                      (classes: water built road forest nature farmland public_green other)
//   {kinds} {species}                  how many kinds of landscape, how many species
//   {focus} {focus.habitat}            the species in focus on slides 6 to 8, and what it needs
//   {focus.cores} {focus.steps}        its core areas and stepping stones
//   {focus.works} {focus.stuck}        its trips that work, and that get stuck
//   {ges.core_green} {ges.missing} {ges.bottlenecks} {ges.links} {ges.crossings}
//                                      GES totals inside the municipality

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

  // Land cover for the map of slide 2: the classes of the export's land-cover
  // dots (from the BGT), in the order of the panel, with calm colours.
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

  // Slides 6 to 8: the species, in the legend's order, with short names.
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
    woodland:       { label: "woodland",            colour: "#7fd18b" },
    wetland:        { label: "wetland",             colour: "#5fd0e0" },
    water_edge:     { label: "water edges",         colour: "#7aa8ff" },
    flowering_open: { label: "flowering grassland", colour: "#f2a7d0" },
    open_fields:    { label: "open fields",         colour: "#f0cc6a" },
  },
  // With no species chosen, slide 6 moves through these, a few seconds each.
  // Slides 7 and 8 stay with the species slide 6 ended on.
  cycle: ["tree_frog", "red_squirrel", "lapwing", "pollinators"],
  cycleSeconds: 6,

  // Slide 9: the GES map, read in three families plus a quiet background.
  // The legend lists the families; lighting one lights all its parts.
  gesFamilies: [
    { id: "homes",   label: "Homes",   colour: "#5fbf78", note: "core areas, green and water; core waterways" },
    { id: "links",   label: "Links",   colour: "#b8d77e", note: "connections that work, to develop, to strengthen; crossings already solved" },
    { id: "todo",    label: "To do",   colour: "#ff9f6a", note: "missing connections, bottlenecks, areas to develop" },
    { id: "context", label: "Meadow and farmland birds", colour: "#9c8c5a", note: "open landscape, shown as a quiet tint" },
  ],
  // The parts of the GES map. Whether a part shows as area, line or points
  // comes from data/ges.json; here only its family and colour.
  ges: [
    { id: "core_green",                   family: "homes",   colour: "#5fbf78" },
    { id: "core_water",                   family: "homes",   colour: "#5b9fd8" },
    { id: "connection_green",             family: "links",   colour: "#b8d77e" },
    { id: "connection_develop_primary",   family: "links",   colour: "#f2d36b" },
    { id: "connection_develop_secondary", family: "links",   colour: "#d9e3a0" },
    { id: "crossing_solved",              family: "links",   colour: "#9be0a8" },
    { id: "connection_missing",           family: "todo",    colour: "#f08a6a" },
    { id: "bottleneck_solve",             family: "todo",    colour: "#ff9f6a" },
    { id: "area_develop",                 family: "todo",    colour: "#e8a0b4" },
    { id: "meadow_arable_birds",          family: "context", colour: "#9c8c5a" },
  ],
  // Progress: the GES map before this round of fixes (run of 12 December 2026),
  // compared with the current data on slide 9.
  progress: [
    { label: "Green core areas", before: 18, unit: "", now: "core_green.rows" },
    { label: "Missing connections", before: 90, unit: " km", now: "connection_missing.total" },
  ],

  // The scenes, in order. Each scene is one main movement.
  //   finding: the one sentence a viewer should take away (stays on screen)
  //   beats:   captions that follow the movement, each from its second on
  //   more:    "how we know": method and sources, folded away
  //   seconds: how long the movement takes; read: extra seconds before the
  //            page moves on by itself (when nobody is pressing keys)
  // Keys while presenting: right/left arrow to move, 1–9 to light a legend row,
  // 0 or Escape to light everything again, N to hide the captions, P to pause.
  scenes: [
    { id: "question-pulls", seconds: 28, read: 6, title: "Collected",
      finding: "{datasets} public datasets, gathered automatically",
      beats: [
        { at: 0,  text: "Everything starts with one question." },
        { at: 5,  text: "The question pulls: one by one, the harvester collects every public dataset it can find." },
        { at: 21, text: "Together they form one body of data. Data we haven't collected yet stays out of reach, as distant planets." },
      ],
      more: "The harvester is part of naturebase, our open-source tool. It fetches public data (the national base map, the nature network, species observations, plans) and cleans it into one collection. The number beside each dataset is its records: rows or shapes." },

    { id: "assen-appears", seconds: 19, read: 6, title: "Land cover",
      finding: "Assen: a town held between farmland and nature",
      beats: [
        { at: 0,  text: "The data rains down onto the map." },
        { at: 3,  text: "One dot every 40 m inside Assen, showing what lies there." },
        { at: 9,  text: "Then the land around it, ring by ring, out to about 5 km: nature doesn't stop at the municipal border." },
      ],
      more: "Land cover from the BGT, the national base map: water, buildings, roads and types of vegetation. Anything else counts as yards and paving. Inside Assen a dot stands for 40 × 40 m (0.16 ha); around it, 120 × 120 m. The dashed rings are Assen's outline grown by 1 to 5 km." },

    { id: "how-much", seconds: 13, read: 7, title: "Land cover, how much",
      finding: "Farmland covers {in.farmland} of Assen; town green {in.public_green}",
      beats: [
        { at: 0,  text: "The map condenses into two rings." },
        { at: 4,  text: "Inside: Assen. Outside: the land around it." },
        { at: 8,  text: "Around Assen farmland takes {out.farmland}. Town green is {in.public_green} inside, against {out.public_green} around it." },
      ],
      more: "Each share is counted from the dots: a class's share of all dots inside Assen, and of all dots around it. The same dots as the map, in another form: a map shows where, a ring shows how much." },

    { id: "what-kind", seconds: 16, read: 8, title: "Kinds of landscape",
      finding: "{kinds} kinds of landscape, found without looking at the map",
      beats: [
        { at: 0,  text: "The rings tear loose." },
        { at: 3,  text: "Every dot moves next to the dots whose surroundings look like its own." },
        { at: 9,  text: "Close together means alike, not near. From town, through suburbs and woods, to open farmland." },
      ],
      more: "For every dot we counted the land cover within about 300 m: its fingerprint. A machine learning method (UMAP) places dots with similar fingerprints close together; a second (KMeans) splits them into groups, which we named by their main land cover. Unsupervised: nobody told the computer what is town or woods. An exploration made for this presentation, on top of the naturebase data; not part of the GES analysis." },

    { id: "kinds-on-map", seconds: 14, read: 7, title: "Kinds of landscape",
      finding: "The machine's kinds match the neighbourhoods we know",
      beats: [
        { at: 0,  text: "Every dot flies home." },
        { at: 4,  text: "The same map, now coloured by kind of landscape." },
        { at: 8,  text: "Green suburbs ring the centre; open nature lies to the southwest." },
      ],
      more: "Neighbouring dots share most of their 300 m surroundings, so the kinds form smooth areas partly by design. They still show which mix of land is typical where. Next step: test other window sizes and the spatial autocorrelation." },

    { id: "needs", seconds: 9, read: 9, title: "What each species needs",
      finding: "{species} species stand for the ecological structure",
      beats: [
        { at: 0,  text: "Now we look through the eyes of animals." },
        { at: 2,  text: "Lit: the land that fits the {focus}, which needs {focus.habitat}. Brighter is a better fit." },
      ],
      more: "Each species has a habitat profile: woodland, wetland, water edges, flowering grassland or open fields. naturebase rates every place for each profile: a high fit, a medium fit, or none. Since 13 December each species uses its own profile instead of one shared general profile." },

    { id: "homes", seconds: 8, read: 7, title: "Where each species lives",
      finding: "Land that fits is not yet a home",
      beats: [
        { at: 0,   text: "Not all land that fits is a home." },
        { at: 1,   text: "Land that is too small or too scattered drains away." },
        { at: 3.5, text: "What remains gathers into homes: {focus.cores} core areas and {focus.steps} stepping stones for the {focus}." },
      ],
      more: "A core area is large enough to hold a population; a stepping stone is a smaller place that helps animals move between them. Each circle is one home, sized by its area." },

    { id: "network", seconds: 10, read: 8, title: "How each species moves",
      finding: "Many trips between homes get stuck",
      beats: [
        { at: 0,   text: "Between homes, animals have to travel." },
        { at: 1.5, text: "Light moves where the trip works: {focus.works} trips for the {focus}." },
        { at: 4,   text: "Where it can't, the trip stops at a warm point, a road or a gap in the way: {focus.stuck} trips get stuck." },
      ],
      more: "naturebase works out each species' trips over the landscape, with its own way of moving (walking or flying) and its own distance. A trip that is too far or blocked gets a bottleneck: the place where it fails. Lines run from home to home; the real routes follow the landscape." },

    { id: "answer", seconds: 13, read: 12, title: "The ecological structure",
      finding: "Green at its core, with {ges.missing} of connections still missing",
      beats: [
        { at: 0,   text: "All species together." },
        { at: 2.5, text: "Homes: {ges.core_green} of core area that many species share." },
        { at: 5.5, text: "Links: {ges.links} of connections that already work, plus the ones to develop." },
        { at: 8.5, text: "To do: {ges.missing} of missing connections and {ges.bottlenecks} bottlenecks to solve." },
      ],
      more: "The GES map combines all species: where homes overlap it becomes core area, where trips overlap a connection. Areas to develop are where a small change would join homes. All totals are inside the municipality. Connections are drawn as straight lines between homes for now; routes along the landscape are a next step in naturebase." },
  ],
};
