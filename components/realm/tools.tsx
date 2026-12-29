"use client";
import { useState, useEffect } from "react";
import {
  Calculator,
  ChartNoAxesCombined,
  ArrowUpRight,
  Swords,
  BookOpen,
  Layers,
} from "lucide-react";
import { redplayTests } from "@/lib/tests/data";
import {
  type Bridge,
  type Log,
  classes,
  editions,
  day,
  dateKey,
} from "@/lib/realm/model";
import { Pick } from "./shared";
const fmt = (v: number) => v.toLocaleString("ru", { maximumFractionDigits: 3 });
const spots = redplayTests.flatMap((test, i) =>
  test.scenarios.flatMap((s) =>
    Object.entries(s.values).map(([id, x]) => ({
      ...x,
      hero: i ? "diversant" : id,
      name: i
        ? test.contenders.find((c) => c.id === id)?.name || s.name
        : s.name,
      slug: test.slug,
      minutes: s.durationMinutes,
      scenario: s.name,
    })),
  ),
);
const slots = [
  "Оружие",
  "Броня",
  "Плащ",
  "Бижутерия",
  "Браслеты",
  "Талисманы",
  "Артефакты",
  "Агатионы",
];
const stats = [
  "Физ. атака",
  "Урон в PvE, %",
  "Шанс крита, %",
  "Откат, сек.",
  "Стоимость, млн",
];
const fields = [
  "Время замера, мин",
  "Адена, млн",
  "Расходы, млн",
  "Опыт, млн",
  "Часов в день",
  "Дней",
];
const cards = [
  ["Лаборатория фарма", "Адена, опыт и чистая прибыль", "#farm", Calculator],
  ["Сравнить сборки", "Снаряжение и параметры", "#gear", Layers],
  ["Тесты RedPlay", "Классы, локации и фарм", "/lineage-2/tests", Swords],
  [
    "Онлайн серверов",
    "История и сравнение",
    "/lineage-2/online",
    ChartNoAxesCombined,
  ],
  [
    "Атрибут стихий",
    "Гайд и калькулятор Main",
    "/lineage-2/main/guides/atribut-stihiy",
    BookOpen,
  ],
] as const;
function profit(v: Record<string, string>) {
  const k = 60 / Number(v[fields[0]]);
  const gross = Number(v[fields[1]]) * k,
    cost = Number(v[fields[2]] || 0) * k,
    net = gross - cost;
  return [
    gross,
    cost,
    net,
    net * Number(v[fields[4]]),
    net * Number(v[fields[4]]) * Number(v[fields[5]]),
    Number(v[fields[3]] || 0) * k,
  ];
}
const result = [
  "Адена в час",
  "Расходы в час",
  "Чистыми в час",
  "За день",
  "За период",
  "Опыт в час",
];
const defaults = {
  "Время замера, мин": "60",
  "Часов в день": "12",
  Дней: "30",
};
export function Tools({ e, id, me }: { e: number; id: string; me?: Bridge }) {
  const [tab, mode] = useState(location.hash === "#gear" ? "gear" : "farm");
  useEffect(() => {
    const change = () => mode(location.hash === "#gear" ? "gear" : "farm");
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <>
      <div className="r-toolgrid">
        {cards.map(([name, label, url, Icon]) => (
          <a
            href={url}
            key={url}
            onClick={() => {
              if (url.startsWith("#")) mode(url.slice(1));
            }}
            aria-current={url === "#" + tab}
          >
            <Icon size={23} />
            <div>
              <strong>{name}</strong>
              <small>{label}</small>
            </div>
            <ArrowUpRight size={16} />
          </a>
        ))}
      </div>
      <Workshop key={e + tab} gear={tab === "gear"} e={e} id={id} me={me} />
    </>
  );
}
function Workshop({
  gear,
  e,
  id,
  me,
}: {
  gear: boolean;
  e: number;
  id: string;
  me?: Bridge;
}) {
  const key = gear ? "gear" : "runs",
    logs = me?.store[key] || [];
  const [chosen, select] = useState<string[]>([]);
  const [hero, pick] = useState(id || classes(e)[0][0]),
    [server, where] = useState(
      me?.profile.edition === e ? me.profile.server : "",
    ),
    [name, title] = useState("");
  const [v, set] = useState<Record<string, string>>(gear ? {} : defaults),
    [ref, choose] = useState(""),
    [ask, confirm] = useState("");
  const data = profit(v),
    shown = logs.filter((x) => x.edition === e);
  const valid =
    !!name.trim() &&
    (gear
      ? [...slots, ...stats].some((k) => v[k]?.trim())
      : !!v[fields[0]] &&
        !!v[fields[1]] &&
        Number(v[fields[0]]) > 0 &&
        data.every(Number.isFinite));
  const field = (label: string, text = false, max = 1e12, min = 0) => (
    <label key={label}>
      {label}
      <input
        value={v[label] || ""}
        type={text ? "text" : "number"}
        min={min}
        max={max}
        step="any"
        maxLength={56}
        placeholder={text ? "Название и заточка" : "0"}
        required={!gear && [0, 1, 4, 5].includes(fields.indexOf(label))}
        onChange={(x) => set({ ...v, [label]: x.target.value })}
      />
    </label>
  );
  const benchmarks = spots.filter(
    (x) => [2, 4].includes(e) && x.hero === hero && x.xpPerHour != null,
  );
  const benchmark = benchmarks[Number(ref)];
  const compared = chosen
    .map((id) => shown.find((x) => x.id === id))
    .filter((x): x is Log => !!x);
  const ok =
    !gear &&
    Number(v[fields[0]]) > 0 &&
    !!v[fields[1]] &&
    fields.every((k) => Number(v[k] || 0) >= 0) &&
    Number(v[fields[4]]) <= 24 &&
    Number(v[fields[5]]) <= 366 &&
    data.every(Number.isFinite);
  return (
    <section className="r-section" id={gear ? "gear" : "farm"}>
      <div className="r-between">
        <h2>{gear ? "Конструктор экипировки" : "Лаборатория фарма"}</h2>
        <div className="r-tabs">
          {["Фарм", "Сборки"].map((s, i) => (
            <a
              aria-current={gear === !!i}
              key={s}
              href={i ? "#gear" : "#farm"}
              onClick={() =>
                document
                  .querySelector<HTMLAnchorElement>(
                    '.r-toolgrid a[href="' + (i ? "#gear" : "#farm") + '"]',
                  )
                  ?.click()
              }
            >
              {s}
            </a>
          ))}
        </div>
      </div>
      <div className="r-split">
        <form
          className="r-panel"
          onSubmit={(x) => {
            x.preventDefault();
            if (!valid || !me || !me.ready) return;
            const log = {
              id: crypto.randomUUID(),
              day: dateKey(),
              name: name.trim(),
              hero,
              server,
              edition: e,
              values: v,
            };
            me.put({ [key]: [log, ...logs].slice(0, 30) });
            title("");
            select([log.id, ...chosen].slice(0, 4));
          }}
        >
          <div className="r-fields">
            <label>
              Класс
              <Pick
                e={e}
                id={hero}
                any={false}
                set={(s) => {
                  pick(s);
                  choose("");
                }}
              />
            </label>
            <label>
              Сервер
              <input
                placeholder="Сервер"
                value={server}
                maxLength={38}
                onChange={(x) => where(x.target.value)}
              />
            </label>
            <label className="wide">
              {gear ? "Название сборки" : "Локация и условия"}
              <input
                value={name}
                maxLength={64}
                placeholder={
                  gear ? "Например, на откат" : "Где и с каким бустом фармил"
                }
                onChange={(x) => title(x.target.value)}
                required
              />
            </label>
            {gear
              ? slots.map((k) => field(k, true))
              : fields.map((k, i) =>
                  field(
                    k,
                    false,
                    i === 4 ? 24 : i === 5 ? 366 : 1e12,
                    i === 0 || i >= 4 ? 0.01 : 0,
                  ),
                )}
          </div>
          {gear && (
            <>
              <h3>Итоговые параметры из игры</h3>
              <div className="r-fields">{stats.map((s) => field(s))}</div>
            </>
          )}
          <button disabled={!me?.ready || !valid} className="r-action">
            {gear ? "Сохранить сборку" : "Сохранить замер"}
          </button>
          <small>
            {me?.registered ? "В профиле" : "На этом устройстве"} · последние 30
            записей
          </small>
        </form>
        <div>
          <div className="r-panel r-dark">
            <small>
              {editions[e]} · {classes(e).find((h) => h[0] === hero)?.[1]}
            </small>
            <h3>{gear ? name || "Моя сборка" : "Чистая прибыль в час"}</h3>
            {!gear && (
              <div className="r-number">{ok ? fmt(data[2]) + " млн" : "—"}</div>
            )}
            {gear ? (
              <p>
                Выбери предметы и запиши итоговые значения из окна персонажа.
                Для сравнения сохрани ещё один вариант с теми же бафами.
              </p>
            ) : (
              <p>
                Укажи доход и расходы за один замер. Все суммы и опыт — в
                миллионах.
              </p>
            )}
            {(gear ? [...slots, ...stats].filter((k) => v[k]) : result).map(
              (k, i) => (
                <div className="r-pair" key={k}>
                  <span>{k}</span>
                  <b>
                    {gear
                      ? v[k]
                      : ok && (i !== 5 || v[fields[3]])
                        ? fmt(data[i]) + " млн"
                        : "—"}
                  </b>
                </div>
              ),
            )}
          </div>
          {!gear && !!benchmarks.length && (
            <div className="r-panel">
              <h3>Сверить с RedPlay</h3>
              <select
                aria-label="Тест RedPlay"
                value={ref}
                onChange={(x) => choose(x.target.value)}
              >
                <option value="">Выбери спот</option>
                {benchmarks.map((x, i) => (
                  <option key={i} value={i}>
                    {x.name} · {x.minutes} мин
                  </option>
                ))}
              </select>
              {ref && benchmark && (
                <>
                  <p>
                    За час · {fmt(benchmark.xpPerHour!)} млн XP
                    {benchmark.adenaPerHour != null
                      ? " и " + fmt(benchmark.adenaPerHour) + " млн адены"
                      : ""}
                    .
                  </p>
                  {ok && !!benchmark.adenaPerHour && (
                    <p>
                      Разница по адене до расходов ·{" "}
                      {fmt((data[0] / benchmark.adenaPerHour - 1) * 100)}%
                    </p>
                  )}
                  {ok && v[fields[3]] && (
                    <p>
                      Разница по опыту ·{" "}
                      {fmt((data[5] / benchmark.xpPerHour! - 1) * 100)}%
                    </p>
                  )}
                  <a
                    className="r-link"
                    href={"/lineage-2/tests/" + benchmark.slug}
                  >
                    Условия теста →
                  </a>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <section className="r-section">
        <h2>
          {gear ? "Мои сборки" : "Мои замеры"} <small>{shown.length}</small>
        </h2>
        <p>Выбери до четырёх записей одной версии для сравнения.</p>
        {shown.map((l) => (
          <div className="r-record" key={l.id}>
            <label>
              <input
                type="checkbox"
                checked={chosen.includes(l.id)}
                disabled={chosen.length >= 4 && !chosen.includes(l.id)}
                onChange={(x) =>
                  select(
                    x.target.checked
                      ? [...chosen, l.id]
                      : chosen.filter((k) => k !== l.id),
                  )
                }
              />
              <span>
                {l.name}
                <small>
                  {day(l.day)} · {classes(e).find((h) => h[0] === l.hero)?.[1]}{" "}
                  {l.server}
                </small>
              </span>
            </label>
            {!gear && <b>{fmt(profit(l.values)[2])} млн/ч</b>}
            <button
              onClick={() => {
                pick(l.hero);
                where(l.server);
                title(l.name);
                set(l.values);
                choose("");
                document
                  .getElementById(gear ? "gear" : "farm")
                  ?.scrollIntoView();
              }}
            >
              Повторить
            </button>
            <button
              onClick={() => {
                if (ask === l.id) {
                  me?.put({ [key]: logs.filter((x) => x.id !== l.id) });
                  select(chosen.filter((id) => id !== l.id));
                  confirm("");
                } else confirm(l.id);
              }}
            >
              {ask === l.id ? "Подтвердить удаление" : "Удалить"}
            </button>
            {ask === l.id && (
              <button onClick={() => confirm("")}>Отмена</button>
            )}
          </div>
        ))}
        {!!compared.length && (
          <div className="r-table">
            <table>
              <thead>
                <tr>
                  <th>Параметр</th>
                  {compared.map((l) => (
                    <th key={l.id}>{l.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(gear ? [...slots, ...stats] : result).map((k, i) => (
                  <tr key={k}>
                    <td>{k}</td>
                    {compared.map((l, j) => {
                      const value = (x: Log) =>
                        gear
                          ? x.values[k]
                          : i === 5 && !x.values[fields[3]]
                            ? undefined
                            : profit(x.values)[i];
                      const a = value(l),
                        b = value(compared[0]),
                        delta = Number(a) - Number(b);
                      return (
                        <td key={l.id}>
                          {a == null ? "—" : gear ? a : fmt(Number(a)) + " млн"}
                          {j > 0 &&
                          (!gear || stats.includes(k)) &&
                          !!delta &&
                          Number.isFinite(delta) ? (
                            <small>
                              {delta > 0 ? "+" : ""}
                              {fmt(delta)}
                            </small>
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
