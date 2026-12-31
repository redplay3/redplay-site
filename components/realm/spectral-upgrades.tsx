import cain from "../main-equipment/cain.json";
import data from "../main-equipment/crystals.json";
import { items, otherFacts } from "./spectral-items";

import s from "./spectral-upgrades.module.css";
import { usePart, useBuild } from "../main-equipment/build-fields";

type Item = keyof typeof items;
type Soul = "mer" | "tersi";
import { loadouts } from "./spectral-items";
import { isArmor, useEquipment } from "../main-equipment/equipment";

import { Level } from "../main-equipment/level";
import { fsPreset } from "./fs-preset";
export function useUpgrades(idx: number) {
  const { hero } = useBuild(),
    physical = hero !== "fs";
  const groups = loadouts[idx],
    weapon = groups[0][0],
    preset = fsPreset(idx, hero);
  const gear = useEquipment(preset);
  const current = gear.read(weapon)!;
  const lists = groups.map((row, i): Item[] =>
    physical && i === 4
      ? ["dye", "power", "crit"]
      : i === 0
        ? current.twoHand
          ? [weapon]
          : [weapon, idx ? "levi" : "sigil"]
        : i === 1 && idx
          ? [...row, "cloak"]
          : i === 3 && idx
            ? ["bracelet", ...row]
            : row,
  );
  const [souls, change] = usePart("souls", {
    mer: { level: physical ? [1, 7, 15][idx] : 1, index: 0 },
    tersi: { level: physical ? [1, 7, 10][idx] : 1, index: physical ? 0 : 1 },
  });
  function grade(k: Item) {
    if (k === "mer" || k === "tersi") return "Ур. " + souls[k].level;
    return gear.read(k)?.badge ?? items[k][2];
  }
  function visual(k: Item) {
    if (physical && k === "mer") return ["ensoul_big_p", "Каин"];
    const x = gear.read(k);
    return x ? [x.file, x.title] : items[k];
  }
  function kind(k: Item) {
    const x = gear.read(k);
    if (x && isArmor(x.slot)) return "armor";
    if (x?.slot === "weapon" && x.tier !== "honor") return "weapon";
  }
  function describe(k: Item) {
    const x = gear.read(k);
    if (!x) return otherFacts[k] || [];

    const lines = [...x.lines];
    const setting = gear.accessory(k);
    if (setting?.effect) lines.push("Динайн · " + setting.effect);
    for (const stone of setting?.stones ?? [])
      if (stone.level)
        lines.push(
          stone.property +
            " · " +
            stone.stats.map((row) => row.join(" ")).join(", "),
        );

    if (!physical && x.slot === "sigil")
      lines.push(
        "С «Владением Защитой Веньо» первого уровня символ даёт +1% к физ. и маг. атаке.",
      );
    if (x.slot === "weapon" && x.tier !== "honor")
      lines.push("Две обычные ячейки Кристаллов Души и одна особая.");
    if (isArmor(x.slot))
      lines.push(
        x.tier === "L"
          ? "Две обычные ячейки Кристаллов Души и одна особая."
          : "Одна обычная ячейка Кристалла Души и одна особая.",
      );
    return lines;
  }
  return {
    gear,
    physical,
    warg: hero === "warg",
    lists,
    grade,
    visual,
    kind,
    describe,
    souls,
    change,
    honorWeapon: current.tier === "honor",
  };
}
type Model = ReturnType<typeof useUpgrades>;

export function Crystal({
  id,
  model,
  start,
}: {
  id: Soul;
  model: Model;
  start: boolean;
}) {
  const { level, index } = model.souls[id],
    weapon = id === "mer",
    options = model.physical && id === "mer" ? cain : data[id],
    current = options[index],
    v = level - 1;
  const update = (patch: Partial<{ level: number; index: number }>) =>
    model.change((old) => ({ ...old, [id]: { ...old[id], ...patch } }));
  return (
    <div className={s.crystal}>
      <Level
        label={"Уровень кристалла"}
        min={1}
        max={current.values.length}
        value={level}
        prefix="Ур. "
        onChange={(level) => update({ level })}
      />
      <div className={s.desc}>
        {weapon
          ? model.physical
            ? start
              ? model.warg
                ? "Пример для Воителя Безмятежного. На оружии Почёта эффект не учитывается."
                : "Пример для Резака Безмятежного. На оружии Почёта эффект не учитывается."
              : "Каин · выбери свойство для сравнения. В двух ячейках нужны разные свойства."
            : start
              ? "Пример для оружия Безмятежного. Для Заклинателя Почёта установка не подтверждена."
              : "Оружие · один эффект на кристалл. Два Мермедена в одном оружии должны давать разные эффекты."
          : "Доспехи · бонус на одну вещь. Первые два эффекта общие для всех свойств."}
      </div>
      {!weapon && (
        <div className={s.base}>
          <div>
            Физ. защита <b>{data.common[v][0]}</b>
          </div>
          <div>
            Входящий урон в PvP <b>{v < 5 ? "с ур. 6" : data.common[v][1]}</b>
          </div>
        </div>
      )}
      <div className={s.caption}>
        {weapon ? "Выбери одно свойство" : "Свойство на выбор · бонус с ур. 7"}
      </div>
      <div className={s.options}>
        {options.map((x, i) => (
          <button
            type="button"
            key={x.name}
            aria-pressed={index === i}
            onClick={() => update({ index: i })}
          >
            <span>
              <strong>{x.name}</strong>
              <span>{x.stat}</span>
            </span>
            <b>{x.values[v]}</b>
          </button>
        ))}
      </div>
      <div className={s.desc}>
        {!weapon && level < 7
          ? current.name +
            " на 7-м уровне даст " +
            current.values[6] +
            " к показателю «" +
            current.stat +
            "»."
          : level < current.values.length
            ? current.name +
              " на ур. " +
              (level + 1) +
              " — " +
              current.values[level] +
              "."
            : "Максимальный уровень кристалла."}
      </div>
    </div>
  );
}
export function Socket({
  item,
  model,
  open,
}: {
  item: Item;
  model: Model;
  open: (id: Soul) => void;
}) {
  const id =
    model.kind(item) === "weapon"
      ? "mer"
      : model.kind(item) === "armor" ||
          ["head", "robe", "legs", "hands", "feet"].includes(item)
        ? "tersi"
        : null;
  if (!id) return null;
  const { level, index } = model.souls[id],
    effect = (model.physical && id === "mer" ? cain : data[id])[index];
  return (
    <button type="button" className={s.socket} onClick={() => open(id)}>
      <span>
        {model.visual(id)[1]} · ур. {level}　›
      </span>
      <span>
        {id === "mer"
          ? effect.stat + " " + effect.values[level - 1]
          : "Физ. защита " +
            data.common[level - 1][0] +
            (level >= 6 ? " · PvP " + data.common[level - 1][1] : "") +
            (level >= 7
              ? " · " + effect.stat + " " + effect.values[level - 1]
              : "")}
      </span>
    </button>
  );
}
