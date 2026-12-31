/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { skills } from "./spectral-facts";
import { items, loadouts } from "./spectral-items";
import { useUpgrades } from "./spectral-upgrades";
import { ArtifactBook } from "../main-equipment/artifact-book";
import { Inventory } from "./spectral-inventory";
import rows from "./spectral-runes.json";
import s from "./spectral-loadout.module.css";

type Rank = (typeof rows)[number];
const ids = Array.from(new Set(rows.map((x) => x.id)));
const key = (x: Rank) => x.id + "-" + x.r;
const sum = (ranks: Rank[], kind: "kr" | "ukr") =>
  ranks.reduce((total, x) => total + x[kind], 0);
const base = "/portal/spectral/";
function Price({ ranks }: { ranks: Rank[] }) {
  const kind = ranks[0].kr ? "kr" : "ukr";
  return (
    <span className={s.price}>
      <img width={25} height={25} src={base + kind + ".webp"} alt="" />
      {sum(ranks, kind)} {kind === "kr" ? "КР" : "УКР"}
    </span>
  );
}
export function Budget() {
  const [from, a] = useState(98),
    [to, b] = useState(130),
    [skip, set] = useState<string[]>([]);
  const visible = rows.filter((x) => x.lvl > from && x.lvl <= to);
  const selected = (x: Rank) => !skip.includes(key(x));
  const chosen = visible.filter(selected);
  const reset = () => {
    a(98);
    b(130);
    set([]);
  };
  function toggle(x: Rank, checked: boolean) {
    const affected = visible
      .filter((y) => y.id === x.id && (checked ? y.r <= x.r : y.r >= x.r))
      .map(key);
    set((prev) =>
      checked
        ? prev.filter((k) => !affected.includes(k))
        : Array.from(new Set([...prev, ...affected])),
    );
  }
  return (
    <section id="stones" className={s.module}>
      <h2>Сколько нужно Камней Рун</h2>
      <p>
        На все {ids.length} умений уйдёт{" "}
        <b>
          {sum(rows, "kr")} обычных и {sum(rows, "ukr")} улучшенных камней
        </b>
        . Если часть уже изучена, выбери диапазон и раскрой нужное умение. Можно
        убрать отдельные ранги или всё умение. КР и УКР не взаимозаменяемы. Для
        каждого ранга нужен только указанный тип камня. Стрелка показывает
        изменение относительно предыдущего ранга.
      </p>
      <div className={s.panel}>
        <div className={s.filters}>
          <label>
            Уже изучено
            <select
              value={from}
              onChange={(e) => {
                a(+e.target.value);
                set([]);
              }}
            >
              {Array.from({ length: to - 98 }, (_, i) => (
                <option key={i} value={98 + i}>
                  {i ? "По " + (98 + i) + " ур." : "С нуля"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Цель
            <select
              value={to}
              onChange={(e) => {
                b(+e.target.value);
                set([]);
              }}
            >
              {Array.from({ length: 130 - from }, (_, i) => (
                <option key={i} value={from + i + 1}>
                  {from + i + 1} ур.
                </option>
              ))}
            </select>
          </label>
        </div>
        <output aria-live="polite" className={s.total}>
          {(["kr", "ukr"] as const).map((kind) => (
            <span key={kind}>
              <img src={base + kind + ".webp"} alt="" width={44} height={44} />
              <span>
                <b>{sum(chosen, kind)}</b>
                {kind === "kr" ? "Обычные" : "Улучшенные"}
              </span>
            </span>
          ))}
        </output>
      </div>
      <div className={s.caption}>
        <span>
          Выбрано ступеней{" "}
          <b>
            {chosen.length} из {visible.length}
          </b>
        </span>
        <button type="button" onClick={reset}>
          <RotateCcw size={15} />
          Сбросить
        </button>
      </div>
      <div className={s.list}>
        {ids.map((id) => {
          const group = visible.filter((x) => x.id === id);
          if (!group.length) return null;
          const first = group[0],
            last = group[group.length - 1],
            picked = group.filter(selected),
            partial = picked.length > 0 && picked.length < group.length;
          return (
            <div key={id} className={s.group}>
              <input
                className={s.all}
                type="checkbox"
                aria-label={"Все ранги · " + first.name}
                checked={picked.length === group.length}
                ref={(node) => {
                  if (node) node.indeterminate = partial;
                }}
                onChange={(e) =>
                  toggle(e.target.checked ? last : first, e.target.checked)
                }
              />
              <details>
                <summary>
                  <img
                    className={s.skill}
                    src={base + id + ".webp"}
                    width={40}
                    height={40}
                    alt=""
                  />
                  <span className={s.title}>
                    {first.name}
                    <small>
                      {first.lvl}
                      {first.lvl !== last.lvl ? "–" + last.lvl : ""} ур. ·{" "}
                      {group.length === 1
                        ? "Ранг " + first.r
                        : "Ранги " + first.r + "–" + last.r}
                    </small>
                  </span>
                  {picked.length ? (
                    <Price ranks={picked} />
                  ) : (
                    <span className={s.off}>Пропуск</span>
                  )}
                  <ChevronDown size={18} />
                </summary>
                <div className={s.steps}>
                  <div className={s.fact}>
                    <strong>{skills[id][0]}</strong>
                    <div>{skills[id][1]}</div>
                  </div>
                  {group.map((x) => (
                    <div key={x.r}>
                      <label>
                        <input
                          type="checkbox"
                          checked={selected(x)}
                          aria-label={x.name + " ранг " + x.r}
                          onChange={(e) => toggle(x, e.target.checked)}
                        />
                        <span>Ранг {x.r}</span>
                        <span>{x.lvl} ур.</span>
                        <Price ranks={[x]} />
                      </label>
                      <div className={s.delta}>{skills[id][2](x.r)}</div>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          );
        })}
        {!visible.length && (
          <p>На этих уровнях новых затрат на Камни Рун нет.</p>
        )}
      </div>
      <small>
        КР — Камень Рун, УКР — Улучшенный Камень Рун. Учитываются только платные
        ступени. При выборе старшего ранга предыдущие ранги в этом диапазоне
        добавятся сами.
      </small>
    </section>
  );
}
export function Gear({
  idx,
  slots,
  notes,
}: {
  idx: number;
  slots: string[];
  notes: string[];
}) {
  const [picks, select] = useState<Partial<Record<number, keyof typeof items>>>(
    { 0: loadouts[idx][0][0] },
  );
  const model = useUpgrades(idx);
  return (
    <div className={s.loadout}>
      <Inventory idx={idx} model={model} />
      <small>
        Нажми на предмет, чтобы посмотреть его характеристики и условия действия
        бонусов.
      </small>
      {model.lists.map((list, i) => {
        if (i === 3)
          return (
            <ArtifactBook
              initialGrade={[0, 5, 10][idx]}
              key={"book" + model.gear.revision}
              model={model.gear}
            />
          );
        const pick = list.find((k) => k === picks[i]);
        return (
          <div key={slots[i]} className={s.gearRow}>
            <h4>{slots[i]}</h4>
            <div className={s.pieces}>
              {list.map((k) => {
                const [file, title] = model.visual(k),
                  grade = model.grade(k);
                return (
                  <button
                    type="button"
                    key={k}
                    className={s.item}
                    aria-expanded={pick === k}
                    onClick={() =>
                      select((prev) => ({
                        ...prev,
                        [i]: prev[i] === k ? undefined : k,
                      }))
                    }
                  >
                    <img
                      width={48}
                      height={48}
                      src={base + file + ".png"}
                      alt=""
                    />
                    <span>
                      {title}
                      {grade && <b>{grade}</b>}
                    </span>
                    <ChevronDown size={14} />
                  </button>
                );
              })}
            </div>
            {pick && (
              <div className={s.fact} aria-live="polite">
                <strong>
                  {[model.visual(pick)[1], model.grade(pick)]
                    .filter(Boolean)
                    .join(" · ")}
                </strong>
                {model.describe(pick).map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            )}
            {!model.gear.modified && <p>{notes[i]}</p>}
          </div>
        );
      })}
    </div>
  );
}
