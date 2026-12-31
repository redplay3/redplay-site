import cain from "./cain.json";
import physical from "./samurai-jewels.json";
import type { Snapshot, Parts } from "./build-fields";
import { fsPreset } from "../realm/fs-preset";
import { resolve, type Preset } from "./equipment";
import { validTree } from "./ability-planner";
import { variants } from "./accessory";
const gems = { ...magic, ...physical };
import magic from "./jewels.json";
import crystals from "./crystals.json";
import arts from "./artifacts.json";
import slotsData from "./slots.json";
const { tal } = slotsData;
import catalog from "./catalog.json";
function check(test: unknown): asserts test {
  if (!test) throw Error("Неверные данные сборки");
}
function int(v: unknown, min: number, max: number): asserts v is number {
  check(typeof v === "number" && Number.isInteger(v) && v >= min && v <= max);
}
function obj(v: unknown): asserts v is Parts {
  check(
    v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      Object.getPrototypeOf(v) === Object.prototype,
  );
}
function arr(v: unknown, size: number): asserts v is unknown[] {
  check(Array.isArray(v) && v.length === size);
}
// v1 freezes the three starter kits and the ordering of the stone and artifact catalogs.
export function encode({ idx, parts }: Snapshot, hero = "fs") {
  const base = fsPreset(idx, hero);
  const changes: Parts = {};
  for (const [id, c] of Object.entries((parts.gear ?? {}) as Preset)) {
    if (c && (c.slug !== base[id]?.slug || c.value !== base[id]?.value))
      changes[id] = [c.slug, c.value];
  }
  const text = JSON.stringify([idx, { ...parts, gear: changes }]).replace(
    /[^\x00-\x7F]/g,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );
  return (
    (hero === "warg" ? "w1." : hero === "samurai" ? "s1." : "1.") +
    btoa(text).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
  );
}
export function decode(code: string, hero = "fs"): Snapshot {
  if (hero !== "fs") {
    check(code.startsWith(hero === "warg" ? "w1." : "s1."));
    code = code.slice(1);
  }
  check(code.length < 16000 && /^1\.[a-zA-Z0-9_-]+$/.test(code));
  const raw: unknown = JSON.parse(
    atob(code.slice(2).replaceAll("-", "+").replaceAll("_", "/")),
  );
  arr(raw, 2);
  const [idx, p] = raw;
  int(idx, 0, 2);
  obj(p);
  check(
    Object.keys(p).every((k) =>
      [
        "instincts",
        "cooldown",
        "extension",
        "mode",
        "gear",
        "pvp",
        "souls",
        "inlays",
        "gems",
        "tal",
        "arts",
        "grades",
        "ap",
        "tree",
        "hp",
        "honor",
      ].includes(k),
    ),
  );
  if ("instincts" in p) {
    check(hero === "warg");
    arr(p.instincts, 2);
    int(p.instincts[0], 0, 1);
    int(p.instincts[1], 2, 6);
  }
  if ("extension" in p) {
    check(hero === "warg");
    int(p.extension, 0, 20);
  }
  if ("cooldown" in p) {
    check(
      hero === "warg" &&
        typeof p.cooldown === "string" &&
        p.cooldown.length <= 15 &&
        /^[0-9.]*$/.test(p.cooldown),
    );
  }
  if ("mode" in p) {
    check(hero === "samurai");
    int(p.mode, 0, 1);
  }
  const gear = fsPreset(idx, hero);
  obj(p.gear);
  for (const [id, x] of Object.entries(p.gear)) {
    check(Object.hasOwn(gear, id));
    const part = gear[id]!;
    arr(x, 2);
    const [slug, value] = x;
    check(typeof slug === "string");
    int(value, 0, 100);
    const choice = { slot: part.slot, slug, value };
    check(resolve(choice, hero).value === value);
    gear[id] = choice;
  }
  for (const slot of ["ring", "ear", "dye"]) {
    const list = Object.values(gear)
      .filter((c) => c?.slot === slot)
      .map((c) => c?.slug);
    check(new Set(list).size === list.length);
  }
  if ("pvp" in p) check(typeof p.pvp === "boolean");
  if ("souls" in p) {
    obj(p.souls);
    for (const id of ["mer", "tersi"] as const) {
      const x = p.souls[id];
      const options = id === "mer" && hero !== "fs" ? cain : crystals[id];
      obj(x);
      int(x.index, 0, options.length - 1);
      int(x.level, 1, options[x.index].values.length);
    }
  }
  if ("gems" in p) {
    obj(p.gems);
    for (const [id, x] of Object.entries(p.gems)) {
      check(Object.hasOwn(gems, id));
      obj(x);
      const list = gems[id as keyof typeof gems],
        min = list.length === 3 ? 1 : 0;
      int(x.tier, 0, list.length - 1);
      int(x.level, min, list[x.tier].levels.length - 1 + min);
    }
  }
  if ("inlays" in p) {
    obj(p.inlays);
    for (const [slug, x] of Object.entries(p.inlays)) {
      check(
        [...catalog.ring, ...catalog.ear, ...catalog.neck].some(
          (y) => y.slug === slug,
        ),
      );
      obj(x);
      int(x.dinayn, 0, variants[slug]?.length ?? 0);
      int(x.eva, 0, 10);
      int(x.masia, 0, 10);
    }
  }
  if ("tal" in p) {
    arr(p.tal, 6);
    const families = new Set<string>();
    for (const x of p.tal) {
      arr(x, 2);
      const [id, n] = x;
      int(id, -1, tal.length - 1);
      if (id < 0) {
        check(n === 0);
        continue;
      }
      const t = tal[id],
        min = t.enchant || t.levels.length === 1 ? 0 : 1;
      int(n, min, t.levels.length - 1 + min);
      check(!families.has(t.family));
      if (t.group === "Кара" || t.group === "Маммон") {
        check(!families.has("exclusive:karma"));
        families.add("exclusive:karma");
      }
      families.add(t.family);
    }
  }
  if ("arts" in p) {
    arr(p.arts, 21);
    const used = new Set<number>();
    p.arts.forEach((id, i) => {
      int(id, -1, arts.length - 1);
      if (id === -1) return;
      check(
        !used.has(id) &&
          Math.min(Math.floor(id / 10), 3) === Math.min(i % 7, 3),
      );
      used.add(id);
    });
  }
  if ("grades" in p) {
    arr(p.grades, arts.length);
    p.grades.forEach((n) => int(n, 0, 10));
  }
  for (const honor of [false, true]) {
    const key = honor ? "hp" : "ap",
      n = Object.hasOwn(p, key) ? p[key] : honor ? 12 : 30;
    int(n, 0, honor ? 12 : 45);
    const ids = p[honor ? "honor" : "tree"];
    if (ids != null)
      check(Array.isArray(ids) && ids.length <= n && validTree(ids, honor));
  }
  return { idx, parts: { ...p, gear } };
}
