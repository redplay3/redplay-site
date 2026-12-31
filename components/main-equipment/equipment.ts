import cloaks from "./physical-cloaks.json";
import warg from "./warg-catalog.json";
import leather from "./samurai-catalog.json";
import { details, empty, isAccessory, type Inlay } from "./accessory";
import { useBuild, usePart } from "../main-equipment/build-fields";
import { useState } from "react";
import catalog from "./catalog.json";
import slotsData from "./slots.json";
const { capacities } = slotsData;
import { honor, heavy, light, leviathan as robe } from "./sets";
export type Slot = keyof typeof catalog;
export type Choice = { slot: Slot; slug: string; value: number };
export type Preset = Partial<Record<string, Choice>>;
export const armor = ["head", "robe", "legs", "hands", "feet"] as const;
export const isArmor = (slot: Slot) => armor.some((x) => x === slot);
const physicalCloaks = [catalog.cloak[0], ...cloaks, ...catalog.cloak.slice(1)];
const optionsFor = (slot: Slot, hero: string) =>
  hero !== "fs" && slot === "cloak"
    ? physicalCloaks
    : hero === "warg" && Object.hasOwn(warg, slot)
      ? warg[slot as keyof typeof warg]
      : hero !== "fs" && Object.hasOwn(leather, slot)
        ? leather[slot as keyof typeof leather]
        : catalog[slot];
export function resolve(choice: Choice, hero = "fs") {
  const { slot, slug } = choice;
  const options = optionsFor(slot, hero);
  const item = options.find((x) => x.slug === slug);
  if (!item) throw new Error("Нет предмета " + slug);
  const min = Number(item.rank),
    max = item.levels.length - 1 + min;
  const value = Math.min(max, Math.max(min, choice.value));
  const badge = max === 0 ? "" : (min ? "Ур. " : "+") + value;
  const bonus = item.levels[value - min];
  const twoHand = slot === "weapon" && slug.includes("vozmezdie");
  let base = item.base.replace(/(\d)[ \u00a0\u202f](?=\d{3}\b)/g, "$1");
  if (slot === "weapon") {
    const add = bonus.match(/\d+/g) ?? [];
    let i = 0;
    base =
      (hero === "warg" ? "Кастеты" : twoHand ? "Двуручное" : "Одноручное") +
      " · " +
      base.replace(
        /Атк\. (\d+)/g,
        (_, v) =>
          "Атк. " + (+v + Number(add[i++] ?? 0)).toLocaleString("ru-RU"),
      );
  }
  if (slot !== "weapon" && base)
    base = base.replace(/(Физ|Маг)\. Защ\. (\d+)/g, (_, type, v) => {
      const add = bonus.match(new RegExp(type + "\\. Защ\\. \\+(\\d+)"))?.[1];
      return type + ". защита " + (+v + Number(add ?? 0));
    });
  const lines = [
    slot === "bracelet"
      ? "Ячейки талисманов · " + capacities[slug as keyof typeof capacities]
      : "",
    base ? (value && !min ? "С учётом заточки · " : "") + base : "",
    item.effect,
    value >= 4 && item.four ? "С +4 · " + item.four : "",
    bonus
      ? (min ? "" : value ? "От заточки · " : "Без заточки · ") + bonus
      : "",
  ].filter(Boolean);
  return { ...item, slot, options, min, max, value, badge, twoHand, lines };
}
export function setInfo(gear: Preset, hero = "fs") {
  const leviathan = hero === "warg" ? heavy : hero === "samurai" ? light : robe;
  const parts = Object.values(gear).flatMap((c) =>
    c && isArmor(c.slot) ? [resolve(c, hero)] : [],
  );
  const l = parts.filter((x) => x.tier === "L"),
    h = parts.filter((x) => x.tier === "honor");
  const levi = parts.filter((x) =>
    ["usilenn", "krovav", "temn", "predeln"].includes(x.tier),
  );
  const floor = (group: typeof parts) => Math.min(...group.map((x) => x.value));
  const full = levi.length === 5;
  const step = full ? floor(levi) : 0;
  const bonuses: string[][] =
    h.length === 5
      ? [
          hero === "warg"
            ? [
                "5 частей",
                "Физ. атака, физ. и маг. защита +8%, СИЛ +3, ВЫН +2, мощность физ. и маг. умений +8%.",
              ]
            : hero === "samurai"
              ? [
                  "5 частей",
                  "Физ. атака +8%, скорость +14, СИЛ +3, ВЫН +2, защита от всех стихий +35, мощность физ. и маг. умений +8%.",
                ]
              : honor[0],
        ]
      : leviathan.slice(
          0,
          Math.max(0, levi.length - 1) + Math.max(0, step - 5),
        );
  const glow =
    l.length === 5
      ? floor(l) >= 10
        ? "Лиловое"
        : floor(l) >= 8
          ? "Алое"
          : floor(l) >= 6
            ? "Медное"
            : l.every((x) => x.value === 0)
              ? "Золотое"
              : ""
      : "";
  for (const part of l)
    if (part.value >= 4 && part.four)
      bonuses.push([part.title.split(" ")[0], part.four]);
  if (glow) bonuses.push(["Ранг L", glow + " свечение доспехов."]);
  const summary = [
    levi.length
      ? "Левиафан " + levi.length + "/5" + (full ? " · +" + step : "")
      : "",
    h.length ? "Почёт " + h.length + "/5" : "",
    l.length ? "Превосходство " + l.length + "/5" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const notes = [];
  if (levi.length && !full)
    notes.push(
      "Для бонуса заточки Левиафана не хватает " +
        (5 - levi.length) +
        " из 5 частей.",
    );
  if (full && step < 10) {
    const target = Math.max(6, step + 1);
    notes.push(
      "Для +" +
        target +
        " улучши " +
        levi.filter((x) => x.value < target).length +
        " из 5 частей. " +
        leviathan[target - 2][1],
    );
  }
  if (l.length)
    notes.push(
      "У Превосходства эффекты каждой вещи действуют отдельно. Ещё один бонус открывается на +4.",
    );
  if (h.length && h.length < 5)
    notes.push("Бонус Почёта действует только при пяти частях.");
  return { summary, bonuses, notes };
}
export function useEquipment(preset: Preset) {
  const [fittings, setFittings] = usePart<Record<string, Inlay>>("inlays", {});

  const { hero, update: resetParts } = useBuild();
  const [revision, bump] = useState(0);
  const [gear, setGear] = usePart("gear", preset);
  function read(id: string) {
    const c = gear[id];
    return c ? resolve(c, hero) : undefined;
  }

  const jewelry = Object.keys(gear).filter((k) => isAccessory(gear[k]!.slot));
  function accessory(id: string) {
    const x = gear[id];
    if (!x || !isAccessory(x.slot)) return;
    const peers = jewelry.filter((k) => gear[k]?.slot === x.slot);
    const setting = fittings[x.slug] ?? empty;
    const family = (slug: string) => slug.replace(/^blagoslovenn(aya|oe)-/, "");
    const warning = peers.some(
      (k) => k !== id && family(gear[k]!.slug) === family(x.slug),
    )
      ? "Эффекты обычной и благословенной версий одного украшения не складываются."
      : "";
    function update(patch: Partial<Inlay>) {
      setFittings((prev) => ({
        ...prev,
        [x!.slug]: { ...(prev[x!.slug] ?? empty), ...patch },
      }));
    }
    return {
      ...details(x.slug, x.slot, peers.indexOf(id) === 1, setting),
      setting,
      update,
      warning,
    };
  }
  function change(id: string, slug: string, value: number, all = false) {
    const selected = gear[id];
    if (!selected) return;
    const next = resolve({ slot: selected.slot, slug, value }, hero);
    setGear((prev) => {
      const copy = { ...prev };
      for (const [key, c] of Object.entries(prev)) {
        if (!c) continue;
        if (key === id) copy[key] = { slot: c.slot, slug, value: next.value };
        else if (all && isArmor(next.slot) && isArmor(c.slot)) {
          const match = optionsFor(c.slot, hero).find(
            (x) => x.tier === next.tier,
          );
          if (match)
            copy[key] = { slot: c.slot, slug: match.slug, value: next.value };
        } else if (
          c.slot === selected.slot &&
          c.slug === slug &&
          ["ear", "ring", "dye"].includes(c.slot)
        )
          copy[key] = selected;
      }
      return copy;
    });
  }
  return {
    read,
    change,
    jewelry,
    accessory,
    revision,
    reset: () => {
      bump((v) => v + 1);
      setGear(preset);
      setFittings({});
      resetParts((old) => {
        const copy = { ...old };
        for (const k of ["arts", "grades", "tal"]) delete copy[k];
        return copy;
      });
    },
    modified:
      Object.keys(fittings).length > 0 ||
      JSON.stringify(gear) !== JSON.stringify(preset),
    setInfo: setInfo(gear, hero),
  };
}
