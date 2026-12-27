/** The made-up apps on the demo Home Screen. */
export const families = ["green", "ink", "cobalt", "vermilion", "ivory"] as const;
export type Family = (typeof families)[number];

export interface DemoApp {
  name: string;
  /** A Phosphor icon. */
  glyph: string;
  family: Family;
  category: string;
}

const app = (name: string, glyph: string, family: Family, category: string): DemoApp => ({ name, glyph, family, category });

/** Two pages of 24 cells, 4 across, in the order they start in. `null` is a gap. */
export const pages: (DemoApp | null)[][] = [
  [
    app("Kettle", "cooking-pot", "vermilion", "Kitchen"), app("Harbor", "anchor", "cobalt", "Travel"), app("Juniper", "tree-evergreen", "green", "Outdoors"), null,
    app("Ledger", "chart-bar", "ink", "Money"), app("Lantern", "flame", "vermilion", "Home"), app("Quill", "feather", "ivory", "Make"), app("Nimbus", "cloud", "cobalt", "Outdoors"),
    app("Mosaic", "squares-four", "ivory", "Play"), app("Sprout", "plant", "green", "Home"), null, app("Basalt", "mountains", "ink", "Outdoors"),
    app("Orbit", "planet", "cobalt", "Play"), app("Larder", "carrot", "vermilion", "Kitchen"), app("Inkwell", "pen-nib", "ink", "Make"), app("Lichen", "leaf", "green", "Outdoors"),
    app("Parsnip", "fork-knife", "ivory", "Kitchen"), null, app("Halyard", "sailboat", "cobalt", "Travel"), app("Ember", "fire", "vermilion", "Home"),
    app("Marble", "diamond", "ivory", "Play"), app("Copper", "coins", "ink", "Money"), app("Fernway", "tree", "green", "Travel"), null,
  ],
  [
    app("Drizzle", "drop", "cobalt", "Outdoors"), app("Toolbox", "toolbox", "ink", "Home"), app("Almanac", "calendar-blank", "ivory", "Home"), app("Citrine", "orange", "vermilion", "Kitchen"),
    null, app("Osprey", "bird", "green", "Outdoors"), app("Tandem", "bicycle", "cobalt", "Travel"), app("Bramble", "flower-lotus", "vermilion", "Make"),
    app("Zephyr", "wind", "ivory", "Outdoors"), app("Dovetail", "hammer", "ink", "Make"), null, app("Clover", "puzzle-piece", "green", "Play"),
    app("Tumbler", "barbell", "cobalt", "Play"), app("Nutmeg", "egg", "ivory", "Kitchen"), app("Velvet", "palette", "vermilion", "Make"), app("Cinder", "wallet", "ink", "Money"),
    app("Trailhead", "tent", "green", "Outdoors"), app("Pebble", "couch", "ivory", "Home"), null, app("Foxglove", "receipt", "vermilion", "Money"),
    app("Lodestar", "compass", "ink", "Travel"), app("Bellwether", "bell-ringing", "cobalt", "Home"), null, app("Verdigris", "bank", "green", "Money"),
  ],
];

export const columns = 4;
export const rows = 6;
/** The one that starts crooked. */
export const crooked = "Quill";
