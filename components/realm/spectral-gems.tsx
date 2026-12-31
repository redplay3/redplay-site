import physical from "../main-equipment/samurai-jewels.json";
const data = { ...magic, ...physical };
import { usePart } from "../main-equipment/build-fields";

import magic from "../main-equipment/jewels.json";
import { Level } from "../main-equipment/level";
import s from "./spectral-upgrades.module.css";

type Id = keyof typeof data;
type Setting = { tier: number; level: number };
const stones = ["Обычный", "Большой", "Исключительный"];
const charms = ["Обычный", "Улучшенный"];
const isStone = (id: Id) => data[id].length === 3;

export function useJewels(idx: number) {
  const [changes, set] = usePart<Partial<Record<Id, Setting>>>("gems", {});
  function get(key: string) {
    if (!Object.hasOwn(data, key)) return;
    const id = key as Id;
    const stone = isStone(id);
    const initial = stone
      ? { tier: idx, level: [1, 5, 10][idx] }
      : { tier: idx ? 1 : 0, level: idx === 2 ? 10 : 5 };
    const { tier, level } = changes[id] ?? initial;
    const { file, name, levels } = data[id][tier];
    const min = stone ? 1 : 0;
    function update(next: Setting, all = false) {
      set((prev) => {
        const result = { ...prev };
        for (const k of Object.keys(data) as Id[])
          if (k === id || (all && isStone(k) === stone)) result[k] = next;
        return result;
      });
    }
    return {
      id,
      file,
      name,
      tier,
      level,
      stone,
      min,
      max: levels.length + min - 1,
      badge: (stone ? "Ур. " : "+") + level,
      improved: !stone && tier === 1,
      stats: levels[level - min],
      update,
      initial,
      changed: tier !== initial.tier || level !== initial.level,
    };
  }
  function heading(keys: string[]) {
    const list = keys.map((k) => get(k)!);
    const first = list[0];
    const kind = first.stone ? "Брошь" : "Браслет";
    if (list.some((x) => x.tier !== first.tier))
      return kind + " · Разное качество";
    const name = (
      first.stone
        ? ["Обычные камни", "Большие камни", "Исключительные камни"]
        : ["Обычные агатионы", "Улучшенные агатионы"]
    )[first.tier];
    return (
      kind +
      " · " +
      name +
      (list.every((x) => x.level === first.level)
        ? " " + first.badge.toLowerCase()
        : "")
    );
  }
  return { get, heading };
}

export function GemPanel({
  entry,
}: {
  entry: NonNullable<ReturnType<ReturnType<typeof useJewels>["get"]>>;
}) {
  const { id, tier, stone, min, max, level, stats, update, initial, changed } =
    entry;
  return (
    <div className={s.crystal}>
      <div className={s.qualities} role="group" aria-label="Качество">
        {(stone ? stones : charms).map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={tier === i}
            onClick={() =>
              update({
                tier: i,
                level: Math.min(level, data[id][i].levels.length + min - 1),
              })
            }
          >
            {name}
          </button>
        ))}
      </div>
      <Level
        label={stone ? "Уровень камня" : "Модификация агатиона"}
        min={min}
        max={max}
        prefix={stone ? "Ур. " : "+"}
        value={level}
        onChange={(v) => update({ tier, level: v })}
      />
      {!stone && (
        <span className={s.desc}>
          {id === "fish" || id === "lion"
            ? tier === 0 && level < 4
              ? id === "lion"
                ? "Основная ячейка · Скорость атаки с +4"
                : "Основная ячейка · Скорость магии с +4"
              : "Основная ячейка · Оба умения активны"
            : "Дополнительная ячейка · Основное умение не действует"}
        </span>
      )}
      <div className={s.base}>
        {stats.length ? (
          stats.map(([key, val]) => (
            <div key={key}>
              <span>{key}</span>
              <b>{val.replace("-", "−")}</b>
            </div>
          ))
        ) : (
          <span>Первый бонус появится на +1.</span>
        )}
      </div>
      <div className={s.actions}>
        <button
          type="button"
          className={s.reset}
          onClick={() => update({ tier, level }, true)}
        >
          Применить ко всем {stone ? "камням" : "агатионам"}
        </button>
        {changed && (
          <button
            type="button"
            className={s.reset}
            onClick={() => update(initial)}
          >
            Сбросить предмет
          </button>
        )}
      </div>
    </div>
  );
}
