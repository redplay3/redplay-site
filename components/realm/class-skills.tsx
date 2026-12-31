/* eslint-disable @next/next/no-img-element */
"use client";
import { useState, useRef, useEffect } from "react";
import { ChevronRight, X, Search, Copy, Check, ArrowRight } from "lucide-react";
import s from "./class-atlas.module.css";
export type Ability = {
  id: number;
  name: string;
  group: string;
  about: string;
  ranks: { rank: number; lvl: number; stat: string; routes: string[] }[];
};
type Setup = {
  name: string;
  seq: number[];
  reserve: number[];
  note: string;
  expense: string;
  macro: number[];
};
type Props = {
  book: Ability[];
  costs: { id: number; r: number; kr: number; ukr: number }[];
  facts: Record<number, [string, string, (r: number) => string]>;
  sets: Setup[];
  base: string;
  mode?: number;
  onMode?: (n: number) => void;
};
export function ClassSkills({
  book,
  costs,
  facts,
  sets,
  base,
  mode,
  onMode,
}: Props) {
  const [group, category] = useState("Все"),
    [query, search] = useState(""),
    [local, choose] = useState(0),
    [current, pick] = useState<Ability | null>(null),
    [rank, setRank] = useState(1),
    [full, expand] = useState(false),
    [copied, copy] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const active = mode ?? local,
    select = onMode ?? choose;
  const setup = sets[active],
    find = (id: number) => book.find((x) => x.id === id)!;
  const show = (a: Ability) => {
    pick(a);
    setRank(a.ranks.length);
  };
  useEffect(() => {
    if (!current) return;
    const d = dialog.current!,
      old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    d.showModal();
    d.scrollTop = 0;
    return () => {
      document.body.style.overflow = old;
      d.close();
    };
  }, [current]);
  const clean = (v: string) => v.toLowerCase().replaceAll("ё", "е").trim();
  const list = book.filter(
    (x) =>
      (group === "Все" || x.group === group) &&
      clean(x.name).includes(clean(query)),
  );
  const row = current?.ranks[rank - 1],
    cost = current && costs.find((x) => x.id === current.id && x.r === rank),
    first = current?.ranks.find((x) => x.routes.length);
  const total = costs
    .filter((x) => x.id === current?.id && x.r <= rank)
    .reduce((n, x) => n + (cost?.kr ? x.kr : x.ukr), 0);
  const hint = current && facts[current.id];
  const warg = base === "/portal/warg/";
  const physical = warg || base === "/portal/samurai/";
  const macro = setup.macro
    .map((x) => (physical ? "/useskill " : "/useskillstand ") + find(x).name)
    .join("\n");
  const icon = (id: number) => (
    <img width={44} height={44} src={base + id + ".webp"} alt="" />
  );
  return (
    <section id="skillbook" className={s.atlas}>
      <h2>Умения и панель охоты</h2>
      <div className={s.pills}>
        {sets.map((x, i) => (
          <button
            type="button"
            key={x.name}
            aria-pressed={i === active}
            onClick={() => {
              select(i);
              copy(0);
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className={s.stage}>
        <div className={s.bar} key={active}>
          <div className={s.eyebrow}>Основная связка</div>
          <div className={s.chain}>
            {setup.seq.map((id, i) => (
              <div key={id}>
                <button type="button" onClick={() => show(find(id))}>
                  {icon(id)}
                  {find(id).name}
                </button>
                {i < setup.seq.length - 1 && <ArrowRight size={16} />}
              </div>
            ))}
          </div>
          <div className={s.eyebrow}>Вручную по ситуации</div>
          <div className={s.reserve}>
            {setup.reserve.map((id) => (
              <button key={id} onClick={() => show(find(id))}>
                {icon(id)}
                {find(id).name}
              </button>
            ))}
          </div>
        </div>
        <div className={s.explain}>
          <h3>{setup.name}</h3>
          <div>{setup.note}</div>
          <small>{setup.expense}</small>
          {macro ? (
            <details>
              <summary>
                {warg
                  ? "Макрос усилений перед охотой"
                  : "Макрос для выбранной цели"}
              </summary>
              <pre>{macro}</pre>
              <button
                className={s.copy}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(macro);
                    copy(1);
                  } catch {
                    copy(-1);
                  }
                }}
              >
                {copied === 1 ? <Check size={16} /> : <Copy size={16} />}
                {copied === 1
                  ? "Скопировано"
                  : copied < 0
                    ? "Выдели текст вручную"
                    : "Копировать"}
              </button>
            </details>
          ) : (
            <p>
              Включи обычную атаку на автоохоте. Рывки из макроса будут уводить
              Самурая с места.
            </p>
          )}
        </div>
      </div>
      <div className={s.tools}>
        <h3>Книга умений · {book.length}</h3>
        <label>
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              category("Все");
            }}
            placeholder="Найти умение"
            aria-label="Найти умение"
          />
        </label>
      </div>
      <div className={s.pills}>
        {["Все", ...new Set(book.map((x) => x.group))].map((g) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => {
              category(g);
              search("");
              expand(false);
            }}
          >
            {g}
          </button>
        ))}
      </div>
      <div className={s.catalog}>
        {list
          .slice(0, full || query || group !== "Все" ? list.length : 8)
          .map((a) => (
            <button key={a.id} type="button" onClick={() => show(a)}>
              {icon(a.id)}
              <span>
                {a.name}
                <small>
                  {a.ranks[0].lvl} ур. · {a.group}
                </small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
      </div>
      {!list.length && (
        <p>Такого умения в книге нет. Попробуй часть названия.</p>
      )}
      {!query && group === "Все" && (
        <button className={s.more} onClick={() => expand(!full)}>
          {full
            ? "Свернуть книгу"
            : "Показать все умения (" + book.length + ")"}
        </button>
      )}
      <details>
        <summary>Что точить первым</summary>
        {warg ? (
          <p>
            Сначала проверь, сколько секунд Варг остаётся без «Силы Инстинкта».
            Если есть разрыв, сравни его с прибавкой от ветки «Время» в
            калькуляторе отката. Для «Инстинктивного Рывка» проверь ветку в
            карточке нужного ранга.
          </p>
        ) : physical ? (
          <p>
            На споте с разбросанными целями проверь «Дистанцию» у
            «Преследования» и «Маневра». Если мобы уже рядом, посмотри «Время» у
            «Решимости» и «Пришествия». Доступность ветки зависит от ранга.
          </p>
        ) : (
          <>
            <p>
              Для фарма пачками начни с «Созвать». С шестого ранга можно выбрать
              «Дистанцию», если хозяин постоянно подбегает, или «Мощность», если
              пачке не хватает одного удара. Для одиночных целей проверь
              «Мощность» у «Гнева Теней» с третьего ранга.
            </p>
            <p>
              Если ослабление часто не проходит, сравни «Шанс» у «Зова
              Проклятия» с «Мощностью». Для длинного боя проверь «Время» у «Духа
              Набиаропа» со второго ранга. В карточке показаны только ветки
              выбранного ранга.
            </p>
          </>
        )}
      </details>
      <dialog
        ref={dialog}
        aria-labelledby="ability-name"
        className={s.drawer}
        onCancel={(e) => {
          e.preventDefault();
          pick(null);
        }}
        onClick={(e) => {
          if (e.target === dialog.current) pick(null);
        }}
      >
        {current && row && (
          <div className={s.inside}>
            <div className={s.cap}>
              <span>Lineage 2 Main　/　{current.group}</span>
              <button aria-label="Закрыть карточку" onClick={() => pick(null)}>
                <X />
              </button>
            </div>
            <div className={s.name}>
              {icon(current.id)}
              <h2 id="ability-name">{current.name}</h2>
            </div>
            <div className={s.rank}>
              <label>
                Ранг умения
                <select value={rank} onChange={(e) => setRank(+e.target.value)}>
                  {current.ranks.map((r) => (
                    <option value={r.rank} key={r.rank}>
                      {r.rank} из {current.ranks.length}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                Уровень героя<b>{row.lvl}</b>
              </div>
            </div>
            {hint && <b className={s.cost}>{hint[0]}</b>}
            <div>{current.about || hint?.[1]}</div>
            {(row.stat || hint) && (
              <div className={s.result}>{row.stat || hint?.[2](rank)}</div>
            )}
            {rank > 1 &&
              row.stat &&
              current.ranks[rank - 2].stat !== row.stat && (
                <div className={s.before}>
                  На предыдущем ранге · {current.ranks[rank - 2].stat}
                </div>
              )}
            <h3>Камни Рун</h3>
            {cost ? (
              <div className={s.cost}>
                <img
                  alt=""
                  width={32}
                  height={32}
                  src={base + (cost.kr ? "kr" : "ukr") + ".webp"}
                />
                {cost.kr ? "Обычные" : "Улучшенные"} × {cost.kr || cost.ukr} за
                этот ранг
              </div>
            ) : (
              <div>На этом ранге Камни Рун не требуются.</div>
            )}
            {cost && total > (cost.kr || cost.ukr) && (
              <div className={s.before}>
                С первого ранга по выбранный · {total} {cost.kr ? "КР" : "УКР"}
              </div>
            )}
            <h3>Ветки заточки</h3>
            {row.routes.length ? (
              <div className={s.tags}>
                {row.routes.map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
            ) : first ? (
              "Доступны с ранга " +
              first.rank +
              " на " +
              first.lvl +
              "-м уровне."
            ) : (
              "В базе для этого умения ветки не указаны."
            )}
            {costs.some((x) => x.id === current.id) && (
              <a
                href={physical ? "#runes" : "#stones"}
                onClick={() => pick(null)}
              >
                Рассчитать стоимость рангов <ArrowRight size={16} />
              </a>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
