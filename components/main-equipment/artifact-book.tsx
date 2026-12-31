/* eslint-disable @next/next/no-img-element */
"use client";
import { usePart, useBuild } from "../main-equipment/build-fields";
import { useState } from "react";
import { LockKeyhole, Plus } from "lucide-react";
import type { useEquipment } from "./equipment";
import arts from "./artifacts.json";
import slotsData from "./slots.json";
const { capacities, rewards } = slotsData;
import { Level } from "./level";
import s from "./slots.module.css";
const path = "/portal/spectral/";
const capacity: Record<string, number> = capacities;
const groups = ["Атака", "Защита", "Поддержка", "Баланс"];
const kind = (i: number) => Math.min(i % 7, 3);
const type = (k: number) => (k < 10 ? 0 : k < 20 ? 1 : k < 30 ? 2 : 3);
const fsDefaults = [
  10, 11, 21, 32, 45, 37, 47, 7, 12, 23, 41, 42, 38, 48, 2, 13, 24, 34, 49, 50,
  51,
].map((i) => i - 1);
const position = [
  [7, 4],
  [8, 3],
  [6, 3],
  [6, 1],
  [8, 1],
  [6, 2],
  [8, 2],
  [3, 6],
  [2, 7],
  [4, 7],
  [2, 8],
  [4, 8],
  [2, 9],
  [4, 9],
  [11, 6],
  [10, 7],
  [12, 7],
  [10, 8],
  [12, 8],
  [10, 9],
  [12, 9],
];
const val = (k: number, n: number) =>
  ([19, 50].includes(k) && n ? "−" : "") + arts[k].values[n];
export function ArtifactBook({
  model,
  initialGrade,
}: {
  initialGrade: number;
  model: ReturnType<typeof useEquipment>;
}) {
  const book = model.read("artifact")!,
    sets = capacity[book.slug],
    limit = sets * 7;
  const defaults =
    useBuild().hero !== "fs"
      ? [
          0, 10, 20, 30, 34, 42, 45, 4, 11, 22, 40, 41, 32, 47, 7, 12, 21, 48,
          39, 49, 50,
        ]
      : fsDefaults;
  const [slots, swap] = usePart("arts", defaults),
    [selected, choose] = useState(0),
    [grades, set] = usePart(
      "grades",
      arts.map(() => initialGrade),
    ),
    [view, show] = useState(false);
  const i = selected < limit ? selected : 0,
    k = slots[i],
    item = arts[k],
    active = slots.slice(0, limit),
    count = active.filter((x) => x >= 0).length;
  function install(id: number) {
    swap((prev) =>
      prev.map((v, j) => (j === i ? id : id !== -1 && v === id ? k : v)),
    );
  }
  return (
    <div id="artifacts" className={s.section}>
      <h3>Книга артефактов</h3>
      <div className={s.book}>
        <div className={s.left}>
          <label>
            Книга · {count}/{limit} ячеек
            <select
              value={book.slug}
              aria-label="Выбрать книгу"
              onChange={(e) =>
                model.change("artifact", e.target.value, book.value)
              }
            >
              {book.options.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.title}
                </option>
              ))}
            </select>
          </label>
          <div className={s.layout}>
            <button
              type="button"
              aria-label="Открыть эффекты книги"
              className={s.center}
              onClick={() => show(true)}
            >
              <img src={path + book.file + ".png"} alt={book.title} />
              <b>{book.badge}</b>
            </button>
            {slots.map((id, j) => {
              const group = kind(j),
                locked = j >= limit,
                name =
                  "Комплект " +
                  (1 + Math.floor(j / 7)) +
                  " · " +
                  groups[group] +
                  " · " +
                  (locked ? "Закрыто" : (arts[id]?.label ?? "Пусто"));
              return (
                <button
                  type="button"
                  title={name}
                  aria-label={name}
                  disabled={locked}
                  aria-pressed={!view && i === j}
                  key={j}
                  className={s.icon}
                  data-kind={group}
                  style={{
                    gridColumn: `${position[j][0]} / span 2`,
                    gridRow: position[j][1],
                  }}
                  onClick={() => {
                    show(false);
                    choose(j);
                  }}
                >
                  {locked ? (
                    <LockKeyhole size={14} />
                  ) : id < 0 ? (
                    <Plus size={16} />
                  ) : (
                    <>
                      <img alt="" src={path + arts[id].file} />
                      {grades[id] > 0 && <b>+{grades[id]}</b>}
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <div className={s.bonus} data-on={count === limit}>
            <strong>
              {count === limit
                ? "Бонус комплекта активен"
                : "До бонуса · " +
                  (limit - count) +
                  " из " +
                  limit +
                  " ячеек свободно"}
            </strong>
            <div>{rewards[sets - 1]}</div>
          </div>
        </div>
        <div className={s.controls}>
          <div className={s.tabs}>
            {["Артефакты", "Эффекты книги"].map((name, j) => (
              <button
                type="button"
                key={j}
                aria-pressed={view === !!j}
                onClick={() => show(!!j)}
              >
                {name}
              </button>
            ))}
          </div>
          {view ? (
            <>
              {book.max > 0 && (
                <Level
                  label="Заточка книги"
                  value={book.value}
                  min={0}
                  max={book.max}
                  prefix="+"
                  onChange={(v) => model.change("artifact", book.slug, v)}
                />
              )}
              {book.levels[book.value] && (
                <div className={s.note}>{book.levels[book.value]}</div>
              )}
              <strong>Установленные артефакты · {count}</strong>
              <div className={s.effects}>
                {active.map((id, j) =>
                  id < 0 ? null : (
                    <button
                      type="button"
                      key={j}
                      onClick={() => {
                        choose(j);
                        show(false);
                      }}
                    >
                      <img src={path + arts[id].file} alt="" />
                      <span>
                        {arts[id].label} +{grades[id]}
                      </span>
                      <b>{val(id, grades[id])}</b>
                    </button>
                  ),
                )}
              </div>
            </>
          ) : (
            <>
              <strong>
                Комплект {Math.floor(i / 7) + 1} · {groups[kind(i)]}
              </strong>
              <label className={s.choice}>
                Выбрать артефакт
                <select value={k} onChange={(e) => install(+e.target.value)}>
                  <option value={-1}>Пустая ячейка</option>
                  {arts.map((a, id) =>
                    type(id) === kind(i) ? (
                      <option
                        key={id}
                        value={id}
                        disabled={active.includes(id) && id !== k}
                      >
                        {a.label} · +{grades[id]}
                        {active.includes(id) && id !== k ? " · установлен" : ""}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
              <div className={s.library}>
                {arts.map((a, id) => {
                  if (type(id) !== kind(i)) return null;
                  const used = active.includes(id);
                  return (
                    <button
                      key={id}
                      className={s.icon}
                      type="button"
                      aria-pressed={id === k}
                      title={a.label}
                      aria-label={a.label + (used ? " · установлено" : "")}
                      disabled={used && id !== k}
                      onClick={() => install(id)}
                    >
                      <img alt="" src={path + a.file} />
                    </button>
                  );
                })}
              </div>
              {item ? (
                <>
                  <div className={s.name}>
                    <img src={path + item.file} alt="" />
                    <strong>{item.label}</strong>
                    <b>{val(k, grades[k])}</b>
                  </div>
                  <Level
                    label="Модификация артефакта"
                    min={0}
                    max={10}
                    value={grades[k]}
                    prefix="+"
                    onChange={(v) =>
                      set((old) => old.map((x, j) => (j === k ? v : x)))
                    }
                  />
                  <button
                    type="button"
                    className={s.action}
                    onClick={() => install(-1)}
                  >
                    Снять артефакт
                  </button>
                </>
              ) : (
                <div>Выбери артефакт для пустой ячейки.</div>
              )}
              <small>
                В одной группе каждый артефакт можно поставить один раз. Для
                бонуса книги достаточно заполнить все открытые ячейки даже на
                +0.
              </small>
              <button
                type="button"
                className={s.action}
                onClick={() => {
                  swap(defaults);
                  set(arts.map(() => initialGrade));
                }}
              >
                Вернуть расстановку
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
