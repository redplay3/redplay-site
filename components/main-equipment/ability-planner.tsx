"use client";
import { usePart, useBuild } from "../main-equipment/build-fields";
import { useState, type CSSProperties } from "react";
import {
  Swords,
  Shield,
  Orbit,
  BookOpen,
  RotateCcw,
  Plus,
  Minus,
} from "lucide-react";
import data from "./abilities.json";
import s from "./planner.module.css";
const labels = ["Берсерк", "Страж", "Оракул", "Почёт"];
const symbols = [Swords, Shield, Orbit, BookOpen];
const rows = [
  [
    [0, 1, -1, 2],
    [3, 4, 5, 6],
    [7, 8, 9, 10],
    [11, 12, 13, 14],
    [15, 16, 17, 18],
    [-1, 19, -1, -1],
  ],
  [
    [0, 1, 2, 3],
    [4, -1, 5, 6],
    [7, 8, 9, 10],
    [11, 12, 13, 14],
    [15, 16, 17, 18],
    [-1, 19, -1, -1],
  ],
  [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [8, 9, 10, 11],
    [12, 13, 14, -1],
    [15, 16, 17, 18],
    [-1, 19, 20, -1],
  ],
  [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [8, 9, 10, 11],
  ],
];
const prerequisites: Record<number, [number, number]> = {
  7: [3, 2],
  9: [5, 2],
  208: [204, 1],
  211: [207, 1],
  212: [208, 1],
  215: [212, 1],
  217: [214, 1],
};
const branch = (id: number) => Math.floor(id / 100);
const item = (id: number) => data[branch(id)][id % 100];
function threshold(id: number) {
  const b = branch(id),
    row = rows[b].findIndex((r) => r.includes(id % 100));
  return b === 3 ? 0 : b === 2 ? [0, 0, 5, 5, 10, 15][row] : 5 * row;
}
const rank = (ids: number[], key: number) =>
  ids.filter((x) => x === key).length;
function needs(ids: number[], key: number) {
  const pre = prerequisites[key];
  if (pre && rank(ids, pre[0]) < pre[1])
    return "Требуется «" + item(pre[0]).name + "» ур. " + pre[1];
  const min = threshold(key);
  const available = ids.filter(
    (x) => branch(x) === branch(key) && threshold(x) < min,
  ).length;
  return available < min
    ? "Вложи ещё " +
        (min - available) +
        " AP в предыдущие ряды ветки «" +
        labels[branch(key)] +
        "»."
    : "";
}
const path = (pairs: number[][]) =>
  pairs.flatMap(([id, n]) => Array<number>(n).fill(id));
const build = path([
  [0, 3],
  [1, 3],
  [3, 2],
  [6, 3],
  [7, 3],
  [4, 1],
  [11, 4],
  [12, 2],
  [15, 3],
  [17, 3],
  [19, 3],
  [201, 3],
  [202, 2],
  [100, 3],
  [101, 3],
  [102, 3],
  [204, 1],
]);
const honorBuild = path([
  [300, 6],
  [304, 4],
  [308, 2],
]);
export function validTree(ids: number[], honor: boolean) {
  return ids.every(
    (id) =>
      Number.isInteger(id) &&
      id >= 0 &&
      id < (honor ? 312 : 300) &&
      (!honor || id >= 300) &&
      data[branch(id)]?.[id % 100] &&
      rank(ids, id) <= item(id).max &&
      !needs(ids, id),
  );
}
function Planner({ honor = false }: { honor?: boolean }) {
  const { hero } = useBuild();
  const physical = hero !== "fs";
  const route = honor
    ? honorBuild
    : physical
      ? [
          ...path([
            [0, 3],
            [1, 2],
            [5, 2],
            [6, 3],
            [9, 3],
            [1, 1],
            [4, 1],
            [13, 4],
            [12, 2],
            [15, 3],
            [17, 3],
            [19, 3],
          ]),
          ...build.slice(30),
        ]
      : build;
  const [budget, setBudget] = usePart(honor ? "hp" : "ap", honor ? 12 : 30);
  const [manual, edit] = usePart<number[] | null>(
    honor ? "honor" : "tree",
    null,
  );
  const [key, choose] = useState(honor ? 300 : 19);
  const ids = manual ?? route.slice(0, budget);
  const free = budget - ids.length;
  const unit = honor ? "очк." : "AP";
  const current = item(key),
    n = rank(ids, key);
  const without = ids.filter(
    (id, i) => id !== key || i !== ids.lastIndexOf(key),
  );
  const dependent = without.find((id) => needs(without, id));
  const blocked = needs(ids, key);
  const tabs = honor ? [3] : [0, 1, 2];
  function resize(next: number) {
    setBudget(next);
    if (manual) {
      // A replacement prerequisite may be newer than an ability that needs it.
      const kept = manual.slice();
      while (kept.length > next) {
        for (let i = kept.length - 1; i >= 0; i--) {
          const rest = kept.filter((_, j) => j !== i);
          if (rest.every((id) => !needs(rest, id))) {
            kept.splice(i, 1);
            break;
          }
        }
      }
      edit(kept);
    } else choose(route[next - 1] ?? route[0]);
  }
  function select(id: number) {
    choose(id);
  }
  return (
    <div className={s.panel} data-honor={honor}>
      <div className={s.top}>
        <label>
          {honor ? "Очки Почёта" : "Уровень"}{" "}
          <b>{honor ? budget : 85 + budget}</b>
          <input
            type="range"
            aria-valuetext={honor ? String(budget) : String(85 + budget)}
            aria-label={honor ? "Очки Почёта" : "Уровень персонажа"}
            min={0}
            max={route.length}
            value={budget}
            onChange={(e) => resize(+e.target.value)}
          />
        </label>
        {!honor && (
          <div className={s.presets}>
            {[20, 30, 35, 40, 45].map((x) => (
              <button
                key={x}
                aria-pressed={x === budget}
                onClick={() => resize(x)}
              >
                {85 + x}
              </button>
            ))}
          </div>
        )}
        <strong aria-live="polite">
          Свободно{" "}
          <b>
            {free} / {budget} {unit}
          </b>
        </strong>
        <div className={s.actions}>
          <button
            onClick={() => {
              edit(null);
              choose(route[budget - 1] ?? route[0]);
            }}
            aria-pressed={!manual}
          >
            {hero === "warg"
              ? "Сборка Варга"
              : physical
                ? "Сборка Самурая"
                : "Сборка ФС"}
          </button>
          <button
            onClick={() => {
              edit([]);
              choose(route[0]);
            }}
          >
            <RotateCcw size={14} />
            Сбросить
          </button>
        </div>
      </div>
      {!honor && (
        <div className={s.tabs}>
          {tabs.map((b) => (
            <button
              key={b}
              aria-pressed={branch(key) === b}
              onClick={() => select(b * 100)}
            >
              {labels[b]} · {ids.filter((id) => branch(id) === b).length}
            </button>
          ))}
        </div>
      )}
      <div className={s.board}>
        {tabs.map((b) => {
          const Symbol = symbols[b];
          return (
            <div
              key={b}
              className={s.tree}
              data-open={branch(key) === b}
              style={
                {
                  "--tone": ["#ffad62", "#79baff", "#76e6b1", "#ffd27f"][b],
                } as CSSProperties
              }
            >
              <div className={s.title}>
                <Symbol size={17} />
                {labels[b]}
                <b>
                  {ids.filter((id) => branch(id) === b).length} {unit}
                </b>
              </div>
              <Symbol className={s.mark} strokeWidth={0.7} />
              {rows[b].map((row, y) => (
                <div className={s.row} key={y}>
                  {row.map((i, x) => {
                    if (i < 0) return <span key={x} />;
                    const id = b * 100 + i,
                      a = item(id),
                      level = rank(ids, id);
                    return (
                      <button
                        key={x}
                        type="button"
                        aria-label={a.name + " " + level + " из " + a.max}
                        aria-pressed={id === key}
                        title={
                          a.name +
                          " · " +
                          (a.effects[Math.max(level - 1, 0)] ?? a.effects[0])
                        }
                        data-learned={level > 0}
                        data-locked={!!needs(ids, id)}
                        data-link={!!prerequisites[id]}
                        onClick={() => select(id)}
                      >
                        <span
                          style={{
                            backgroundPosition: `-${[25, 75, 125, 175][x] + [0, 219, 438, 658][b] + 1}px -${[112, 167, 223, 278, 334, 389][y] + 1}px`,
                            filter: `brightness(${b !== 1 && b !== 3 && y >= 2 ? 3 : 1.45}) saturate(1.5)`,
                          }}
                        />
                        <b>
                          {level}/{a.max}
                        </b>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          );
        })}
        <div className={s.info}>
          <div className={s.title}>
            {labels[branch(key)]}
            <b>
              Ур. {n} / {current.max}
            </b>
          </div>
          <div key={key} className={s.description}>
            <strong>{current.name}</strong>
            {honor ? (
              <div>{current.effects[0]}</div>
            ) : (
              <>
                {n > 0 && (
                  <div>
                    <small>Сейчас</small>
                    {current.effects[n - 1]}
                  </div>
                )}
                {n < current.max && (
                  <div>
                    <small>Уровень {n + 1}</small>
                    {current.effects[n]}
                  </div>
                )}
              </>
            )}
          </div>
          <div aria-hidden="true" className={s.ranks}>
            {Array.from({ length: current.max }, (_, i) => (
              <span key={i} data-filled={i < n} />
            ))}
          </div>
          <div className={s.adjust}>
            <button
              disabled={!n || dependent !== undefined}
              aria-label="Снять очко"
              onClick={() => edit(without)}
            >
              <Minus size={17} />
            </button>
            <button
              disabled={!!blocked || !free || n >= current.max}
              onClick={() => edit([...ids, key])}
            >
              <Plus size={16} />
              Вложить 1 {unit}
            </button>
          </div>
          <div role="status" className={s.note}>
            {blocked ||
              (dependent !== undefined
                ? "Сначала сними очки с «" + item(dependent).name + "»."
                : n === current.max
                  ? "Достигнут максимальный уровень."
                  : !free
                    ? "Освободи очко или увеличь запас."
                    : "Выбери значок, чтобы посмотреть эффект.")}
          </div>
        </div>
      </div>
      <details className={s.list}>
        <summary>Изучено · {new Set(ids).size}</summary>
        {Array.from(new Set(ids)).map((id) => (
          <button key={id} onClick={() => choose(id)}>
            <b>
              {item(id).name} · {rank(ids, id)}
            </b>
            {item(id).effects[honor ? 0 : rank(ids, id) - 1]}
          </button>
        ))}
      </details>
    </div>
  );
}
export function Abilities() {
  const { hero } = useBuild();
  return (
    <section id="ap">
      <h2>Способности персонажа · AP</h2>
      <p>
        Выбери максимальный достигнутый уровень. После 85-го за каждый новый
        уровень дают 1 AP. Если потеряешь уровень, очки останутся. Ниже 85-го
        способности временно отключатся.
      </p>
      <p>
        В игре открой Alt + T. Сброс стоит 50 000 SP и недоступен в бою или
        после регистрации на Олимпиаду. Здесь можно менять раскладку бесплатно.
      </p>
      <Planner />
      <a href="#my-build">К сохранению сборки ↑</a>
      <p>
        {hero === "warg" ? (
          "Для обоих штормов начни с обычных атак. Сравни точность под «Силой Инстинкта» и без неё, затем проверь прирост от «Шёпота Смерти» на одной пачке."
        ) : hero === "samurai" ? (
          "Сначала проверь обычную атаку под «Знамением». Если мобы пробивают, перенеси часть AP в защиту и сравни расход зелий за 10 минут на том же споте."
        ) : (
          <>
            На 105-м уровне для плотных пачек можно снять одно очко с
            «Кровотечения» и четыре очка с «Искусства Силы». Вложи их в «Щит»
            III и «Магический Барьер» II.
          </>
        )}
      </p>
    </section>
  );
}
export function HonorPlanner() {
  return (
    <>
      <h3>Способности Почёта</h3>
      <p>
        Выбери, сколько очков уже получил. Для фарма я сначала беру «Атаку»,
        затем «Владение Оружием» и «Мощность».
      </p>
      <Planner honor />
      <a href="#my-build">К сохранению сборки ↑</a>
    </>
  );
}
