/* eslint-disable @next/next/no-img-element */
"use client";
import { useBuild, usePart } from "../main-equipment/build-fields";
import { useState } from "react";
import { LockKeyhole, Plus, Clock3 } from "lucide-react";
import slotsData from "./slots.json";
const { tal, capacities } = slotsData;
import type { useEquipment } from "./equipment";
import { Level } from "./level";
import s from "./slots.module.css";
const src = "/portal/spectral/";
const size: Record<string, number> = capacities;
const presets = [
  [
    [0, 1],
    [15, 0],
    [-1, 0],
  ],
  [
    [0, 12],
    [2, 8],
    [6, 0],
    [8, 0],
    [4, 5],
    [13, 0],
  ],
  [
    [1, 10],
    [3, 10],
    [7, 10],
    [9, 10],
    [4, 10],
    [13, 0],
  ],
];
const title = (k: number) =>
  k < 0
    ? "Пусто"
    : (tal[k].group === "Развитие" || tal[k].group === "Кара"
        ? ""
        : tal[k].group + " · ") + tal[k].name;
const types = [...new Set(tal.map((t) => t.group))];
export function Talismans({
  model,
  idx,
  open,
  onOpen,
}: {
  model: ReturnType<typeof useEquipment>;
  idx: number;
  open: boolean;
  onOpen: () => void;
}) {
  const physical = useBuild().hero !== "fs";
  const bracelet = model.read("bracelet")!;
  const count = size[bracelet.slug];
  const [slots, change] = usePart(
    "tal",
    Array.from({ length: 6 }, (_, i) =>
      physical && idx === 0 && i === 1 ? [14, 0] : (presets[idx][i] ?? [-1, 0]),
    ),
  );
  const [index, pick] = useState(-1);
  const current = index < count ? index : -1;
  const active = slots.slice(0, count);
  const [id, n] = active[current] ?? [-1, 0],
    entry = tal[id];
  const filled = active.filter(([k]) => k >= 0);
  const duration = filled.filter(([k]) => tal[k].term);
  function set(
    k: number,
    v = tal[k]?.levels.length > 1 && !tal[k]?.enchant ? 1 : 0,
  ) {
    change((old) =>
      old.map((row, i) =>
        i === current
          ? [k, v]
          : i >= count && overlap(k, row[0])
            ? [-1, 0]
            : row,
      ),
    );
  }
  function overlap(k: number, a: number) {
    return (
      a >= 0 &&
      k >= 0 &&
      (tal[a].family === tal[k].family ||
        [tal[a].group, tal[k].group].sort().join("/") === "Кара/Маммон")
    );
  }
  function conflict(k: number) {
    return active.some(([a], i) => i !== current && overlap(k, a));
  }
  const sayha = active.find(([a]) => tal[a]?.family === "sayha");
  const ready = filled.some(([a, v]) => a === 1 || (a === 0 && v >= 12));
  const pair =
    sayha &&
    tal[sayha[0]].levels[sayha[1] - 1].match(/мощность всех атак [^.]+/i)?.[0];
  const seed = filled.some(([k]) => tal[k].family === "seed");
  const seal = seed && filled.some(([k]) => k === 8);
  const epic = seed && filled.some(([k]) => k === 9);
  function select(i: number) {
    pick(i);
    onOpen();
  }
  const effect = entry?.levels[entry.enchant ? n : Math.max(0, n - 1)]?.replace(
    /В сочетании с .*?умений -\d+%\.\s*/,
    "",
  );
  return (
    <div className={s.right}>
      <div className={s.caption}>
        Правый браслет · Талисманы {filled.length}/{count}
      </div>
      <div className={s.belt}>
        <button
          type="button"
          className={s.icon}
          aria-pressed={open && current === -1}
          title={bracelet.title}
          aria-label={bracelet.title}
          onClick={() => select(-1)}
        >
          <img src={src + bracelet.file + ".png"} alt="" />
          <b>{bracelet.badge}</b>
        </button>
        {slots.map(([k, v], i) => {
          const locked = i >= count,
            item = tal[k],
            name =
              "Ячейка " + (i + 1) + " · " + (locked ? "Закрыта" : title(k));
          return (
            <button
              type="button"
              key={i}
              disabled={locked}
              className={s.icon}
              title={name}
              aria-label={name}
              aria-pressed={open && current === i}
              onClick={() => select(i)}
            >
              {locked ? (
                <LockKeyhole size={16} />
              ) : item ? (
                <>
                  <img alt="" src={src + item.file} />
                  {item.term ? (
                    <b className={s.time}>{item.term}</b>
                  ) : item.levels.length > 1 ? (
                    <b>
                      {item.enchant ? "+" : "Ур."}
                      {v}
                    </b>
                  ) : null}
                </>
              ) : (
                <Plus size={17} />
              )}
            </button>
          );
        })}
      </div>
      {open && (
        <div className={s.panel}>
          {current < 0 ? (
            <>
              <label>
                Браслет для талисманов
                <select
                  value={bracelet.slug}
                  onChange={(e) =>
                    model.change("bracelet", e.target.value, bracelet.value)
                  }
                >
                  {bracelet.options.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.title} · {size[b.slug]}
                    </option>
                  ))}
                </select>
              </label>
              {bracelet.max > 0 && (
                <Level
                  min={0}
                  max={bracelet.max}
                  label="Заточка браслета"
                  value={bracelet.value}
                  prefix="+"
                  onChange={(v) => model.change("bracelet", bracelet.slug, v)}
                />
              )}
              {bracelet.lines.map((line) => (
                <div key={line}>{line}</div>
              ))}
              <small>
                Выбери ячейку справа от браслета. Закрытые ячейки сохраняют
                настройки, их бонусы отключены. Активное умение талисмана
                становится доступно через 30 секунд после экипировки.
              </small>
            </>
          ) : (
            <>
              <label>
                Талисман · ячейка {current + 1}
                <select value={id} onChange={(e) => set(+e.target.value)}>
                  <option value={-1}>Пусто</option>
                  {types.map((group) => (
                    <optgroup key={group} label={group}>
                      {tal.map((x, i) =>
                        group === x.group ? (
                          <option value={i} key={i} disabled={conflict(i)}>
                            {x.name}
                            {x.term ? " · " + x.term : ""}
                            {conflict(i) ? " · конфликт" : ""}
                          </option>
                        ) : null,
                      )}
                    </optgroup>
                  ))}
                </select>
              </label>
              {entry && (
                <>
                  {entry.term && (
                    <strong className={s.gold}>
                      <Clock3 size={15} /> Срок действия · {entry.term}
                    </strong>
                  )}
                  {entry.levels.length > 1 && (
                    <Level
                      min={entry.enchant ? 0 : 1}
                      max={entry.levels.length - (entry.enchant ? 1 : 0)}
                      prefix={entry.enchant ? "+" : "Ур. "}
                      label={
                        entry.enchant
                          ? "Заточка талисмана"
                          : "Уровень талисмана"
                      }
                      value={n}
                      onChange={(v) => set(id, v)}
                    />
                  )}
                  {entry.base && <div>{entry.base}</div>}
                  <div>{effect}</div>
                  {["Маммон", "Кара"].includes(entry.group) && (
                    <small>
                      Кара и талисманы Маммона не складываются. Сними один,
                      чтобы выбрать другой.
                    </small>
                  )}
                  <button
                    type="button"
                    className={s.action}
                    onClick={() => set(-1)}
                  >
                    Снять талисман
                  </button>
                </>
              )}
            </>
          )}
          {pair && (
            <div className={s.note}>
              {ready
                ? "Сайха · " + pair
                : "Бонус Сайхи неактивен. Нужен Бенир ур. 12 или Талисман Души."}
            </div>
          )}
          {seal && (
            <div className={s.note}>
              Семь Печатей с талисманом Семени · атака стихией +50,
              сопротивление всем видам оружия +3%.
            </div>
          )}
          {epic && (
            <div className={s.note}>
              <strong>Энергия Талисмана</strong>
              <div>
                Уровень зависит от заточки пары. Сверь его с эффектом в игре.
              </div>
              <div>
                I · Атака стихией с оружием +50, сопротивление оружию +3%.
              </div>
              <div>
                II · Атака стихией +100, сопротивление оружию +3%, входящий маг.
                урон −3%.
              </div>
              <div>
                III · Атака стихией +200, сопротивление оружию +7%, входящий
                маг. урон −7%.
              </div>
            </div>
          )}
          {duration.length > 0 && (
            <div className={s.temporary}>
              <strong>Временные талисманы</strong>
              <small>
                Указан полный срок действия по описанию предмета. Остаток
                времени смотри в игре.
              </small>
              {active.map(([k], i) =>
                tal[k]?.term ? (
                  <button key={i} onClick={() => select(i)} type="button">
                    <span>{title(k)}</span>
                    <b>{tal[k].term}</b>
                  </button>
                ) : null,
              )}
              <button
                className={s.action}
                type="button"
                onClick={() =>
                  change((old) =>
                    old.map((x, i) =>
                      i < count && tal[x[0]]?.term ? [-1, 0] : x,
                    ),
                  )
                }
              >
                Снять временные
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
