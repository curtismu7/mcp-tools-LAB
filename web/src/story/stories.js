// Copied from the ID-JAG kit (id-jag-standalone web/src/story/stories.js, MIT). All story files and vertical packs are
// loaded at build time. Add a file to data/stories or data/verticals and it is picked up.

import { AIRLINE } from "../brand/airlineBrand.js";

const byFile = (mods) => Object.values(mods).map((m) => m.default ?? m);
const withBrand = (vertical) => vertical.id === AIRLINE.vertical
  ? JSON.parse(JSON.stringify(vertical).replaceAll("{{brand.name}}", AIRLINE.name))
  : vertical;

export const STORIES = byFile(import.meta.glob("../data/stories/*.json", { eager: true })).sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
export const VERTICALS = byFile(import.meta.glob("../data/verticals/*.json", { eager: true })).map(withBrand);

export const DEFAULT_VERTICAL = "airlines";
export const verticalById = (id) => VERTICALS.find((v) => v.id === id) || VERTICALS.find((v) => v.id === DEFAULT_VERTICAL);
export const storyById = (id) => STORIES.find((s) => s.id === id) || STORIES[0];
