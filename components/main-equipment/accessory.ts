import data from "./accessories.json";
import type { Slot } from "./equipment";
export type Inlay = { dinayn: number; masia: number; eva: number };
export const empty: Inlay = { dinayn: 0, masia: 0, eva: 0 };
export const isAccessory = (slot: Slot) =>
  ["ring", "ear", "neck"].includes(slot);
const recipes: Record<
  string,
  { source: string; patch: number; materials: string[][] }
> = data.recipes;
export const variants: Record<string, string[]> = data.plus;
export function details(
  slug: string,
  slot: Slot,
  left: boolean,
  setting: Inlay,
) {
  const index = slot === "neck" ? 0 : (slot === "ear" ? 1 : 3) + Number(left);
  const title =
    slot === "neck"
      ? "Ожерелье"
      : (slot === "ear" ? "Серьга" : "Кольцо") + (left ? " · L" : " · R");
  const options = variants[slug] ?? [];
  const effect = options[setting.dinayn - 1];
  const stones = data.compatible.includes(slug)
    ? data.stones.map(({ name, file, choices }, i) => {
        const key = i ? "eva" : "masia";
        const level = setting[key];
        const variant = choices[index];
        const stats = variant.rows
          .map((row) => [row[0], row[level]])
          .filter((row) => level && row[1] !== "—");
        return { key, name, file, level, property: variant.name, stats };
      })
    : [];
  const price = slug.includes("serga-padshego")
    ? [10, 20]
    : slug.endsWith("-drakona")
      ? [375, 750]
      : slug.endsWith("-angela")
        ? [250, 500]
        : [30, 20];
  return { title, options, effect, stones, recipe: recipes[slug], price };
}
