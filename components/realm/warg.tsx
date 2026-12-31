/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  Crosshair,
  Play,
  HandFist,
  Swords,
  Timer,
  BookOpen,
  SlidersHorizontal,
  ListTree,
  ChartNoAxesColumn,
} from "lucide-react";
import paths from "@/lib/portal/paths.json";
import {
  type Entry,
  type Video,
  type Bridge,
  heroMatch,
  has,
  dateKey,
} from "@/lib/realm/model";
import {
  BuildProvider,
  BuildBar,
  useBuild,
} from "../main-equipment/build-state";
import { usePart } from "../main-equipment/build-fields";
import { Abilities, HonorPlanner } from "../main-equipment/ability-planner";
import { Gear as Inventory } from "./spectral-loadout";
import { Roadmap } from "./spectral-play";
import { ClassSkills } from "./class-skills";
import book from "./warg-book.json";
import { Videos, List } from "./shared";
import { zones } from "./samurai-tables";
import {
  equipment,
  builds,
  instincts,
  advice,
  scenarios,
  costs,
  goals,
  skills,
} from "./warg-data";
import s from "./samurai.module.css";
import w from "./warg.module.css";
const assets = "/portal/warg/",
  guide = paths[8] + "#chapter-2";
function Clip({
  label = "Варг · 3:19",
  className = s.link,
  id = "JHy1sIdwW48",
  at = 0,
}: {
  label?: string;
  className?: string;
  id?: string;
  at?: number;
}) {
  return (
    <a
      className={className}
      data-play={id}
      data-cue=""
      data-start={at}
      href={"https://youtu.be/" + id + "?t=" + at}
      target="_blank"
      rel="noopener"
    >
      <Play size={15} fill="currentColor" />
      {label}
    </a>
  );
}
const classIndex = "/#classes";
const workshop = "?view=tools";
const sections = [
  ["builds", "Инстинкты"],
  ["runes", "Камни Рун"],
  ["skillbook", "Умения"],
  ["equipment", "Экипировка"],
  ["ap", "AP и Почёт"],
  ["cooldown", "Откат"],
  ["spots", "Споты"],
  ["plan", "Мой план"],
];
function Navigation({ mine }: { mine: boolean }) {
  const [active, set] = useState("builds");

  useEffect(() => {
    const update = () => {
      let current = "builds";
      for (const [id] of sections) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 115) current = id;
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5
      )
        current = "articles";
      set(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <nav className={s.nav} aria-label="На странице Варга">
      <div>
        {sections.map(([id, name]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={id === active ? "location" : undefined}
          >
            {name}
          </a>
        ))}
      </div>
      <label className={s.jump}>
        <ListTree size={18} />
        <span>{sections.find(([id]) => id === active)?.[1]}</span>
        <ChevronDown size={16} />
        <select
          aria-label="Перейти к разделу"
          value=""
          onChange={(e) => {
            const id = e.target.value;
            if (id) {
              if (location.hash === "#" + id)
                document.getElementById(id)?.scrollIntoView();
              else location.hash = id;
            }
          }}
        >
          <option value="" disabled>
            Разделы Варга
          </option>
          {sections.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        data-choose-class="Варг"
        data-version="1"
        aria-label={mine ? "Мой класс, изменить профиль" : "Это мой класс"}
      >
        <Bookmark size={18} fill={mine ? "currentColor" : "none"} />
        <span>{mine ? "Мой класс" : "Это мой класс"}</span>
      </button>
    </nav>
  );
}
function Hero({ mine }: { mine: boolean }) {
  return (
    <>
      <div className={s.path}>
        <a href={classIndex}>Классы</a>
        <ChevronRight size={14} />
        Lineage 2 Main
        <ChevronRight size={14} />
        <strong>Варг</strong>
      </div>
      <div className={[s.hero, w.wolf].join(" ")}>
        <div className={s.scenery} />
        <div className={[s.sun, w.moon].join(" ")} />
        <img
          className={[s.character, w.beast].join(" ")}
          fetchPriority="high"
          src={"/portal/classes/warg.webp"}
          alt=""
          width="840"
          height="840"
        />
        <div className={s.copy}>
          <div className={s.kicker}>Lineage 2 Main</div>
          <h1>Варг</h1>
          <div className={s.traits}>
            <span>
              <HandFist />
              Кастеты
            </span>
            <span>
              <Crosshair />
              Автоатака
            </span>
            <span>
              <Swords />
              Массовый урон
            </span>
          </div>
          <div id="class-score-top" />
          <p>
            С «Лунным Прыжком» Варг сам прыгает к следующей цели. Как собрать
            пачку и остаться в радиусе бафера?
          </p>
          <div className={s.actions}>
            <a href={guide} className={s.primary}>
              <BookOpen size={18} />
              Читать гайд
            </a>
            <Clip label="Старт · 3:19" className={s.watch} />
          </div>
        </div>
      </div>
      <Navigation mine={mine} />
    </>
  );
}
function Switcher({
  mode,
  change,
}: {
  mode: number;
  change: (n: number) => void;
}) {
  return (
    <div className={s.toggle} role="group" aria-label="Выбор сборки">
      {builds.map((name, i) => (
        <button key={name} aria-pressed={mode === i} onClick={() => change(i)}>
          {i ? <Crosshair /> : <Swords />}
          {name}
        </button>
      ))}
    </div>
  );
}
function Instincts() {
  const [pair, setPair] = usePart<number[]>("instincts", [1, 2]);
  const [main, extra] = pair;
  const [title, text] = advice[main][extra - 2];
  const skill = instincts[extra];
  return (
    <section id="builds" className={s.split}>
      <div>
        <h2>Инстинкты для фарма</h2>
        <div className={s.options} role="group" aria-label="Условия охоты">
          {scenarios.map(([label, i, j]) => (
            <button
              key={label}
              aria-pressed={i === main && j === extra}
              onClick={() => setPair([i, j])}
            >
              {label}
            </button>
          ))}
        </div>
        <p>
          Надень кастеты. Одновременно работают один физический и один скрытый
          инстинкт. Выбери пару под свой спот.
        </p>
        {["Физический инстинкт", "Скрытый инстинкт"].map((label, i) => (
          <div key={label} className={w.group} role="group" aria-label={label}>
            <strong>{label}</strong>
            <div>
              {instincts.map(
                ({ name, icon, level }, j) =>
                  (i === 0 ? j < 2 : j >= 2) && (
                    <button
                      key={name}
                      aria-pressed={pair[i] === j}
                      onClick={() => setPair(i ? [main, j] : [j, extra])}
                    >
                      <img
                        src={assets + icon + ".png"}
                        alt=""
                        width="36"
                        height="36"
                      />
                      <span>
                        {name}
                        <small>с {level}-го ур.</small>
                      </span>
                      {pair[i] === j && <Check size={15} />}
                    </button>
                  ),
              )}
            </div>
          </div>
        ))}
      </div>
      <aside className={s.verdict} aria-live="polite">
        <div key={pair.join()} className={s.reveal}>
          <div className={w.duo}>
            <img
              src={assets + instincts[main].icon + ".png"}
              alt=""
              width="42"
              height="42"
            />
            +
            <img
              src={assets + skill.icon + ".png"}
              alt=""
              width="42"
              height="42"
            />
            <span>с {skill.level}-го уровня</span>
          </div>
          <h2>{title}</h2>
          <p>{text}</p>
          {[instincts[main], skill].map((it) => (
            <div key={it.name} className={w.explain}>
              <strong>{it.name}</strong>
              <p>{it.text}</p>
            </div>
          ))}
        </div>
        <a className={s.link} href="#spots">
          Проверить свой спот <ArrowRight />
        </a>
      </aside>
    </section>
  );
}
const fmt = (n: number) => n.toLocaleString("ru-RU");
const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
const stonePrice = (row: (typeof costs)[number]) =>
  row[4] ? row[4] + " УКР" : row[3] + " КР";
export function RunePlan({
  stage,
  setStage,
}: {
  stage: number;
  setStage: (stage: number) => void;
}) {
  const [from, start] = useState(0);
  const [level, title, note, art] = goals[stage];
  const [limit, choose] = useState("all");
  const [learned, mark] = useState<string[]>([]);
  const rows = costs.filter(
    ([lv, name]) =>
      lv > from &&
      lv <= level &&
      (limit === "all" ||
        (limit === "level" && lv === level) ||
        (limit === "instinct" && instincts.some((sk) => sk.name === name)) ||
        (limit === "wolf" && name === "Усиление Огромного Волка")),
  );
  const left = rows.filter((x) => !learned.includes(x.join("-")));
  const ordinary = left.reduce((n, r) => n + r[3], 0),
    improved = left.reduce((n, r) => n + r[4], 0);
  return (
    <section className={s.section} id="runes">
      <div className={s.head}>
        <h2>Камни Рун по уровням</h2>
        <a href="#skillbook" className={s.link}>
          Эффекты умений <ArrowRight />
        </a>
      </div>
      <div
        className={s.steps}
        role="group"
        aria-label="Целевой уровень персонажа"
      >
        {goals.map(([lv], i) => (
          <button
            key={lv}
            aria-pressed={stage === i}
            onClick={() => {
              setStage(i);
              if (from >= lv) start(0);
            }}
          >
            {lv}
            <span> ур.</span>
          </button>
        ))}
      </div>
      <div className={s.pathGrid}>
        <div className={s.stage} aria-live="polite">
          <div key={stage} className={s.reveal}>
            <div className={s.runeTitle}>
              <img width="46" height="46" src={assets + art + ".png"} alt="" />
              <div>
                <small>{level} уровень</small>
                <h3>{title}</h3>
              </div>
            </div>
            <p>{note}</p>
            <a className={s.link} href="#equipment">
              К экипировке <ArrowRight />
            </a>
          </div>
        </div>
        <div className={s.budget}>
          <h3>Сколько камней отложить</h3>
          <div className={s.inputs}>
            <label>
              Что изучено
              <select
                disabled={limit === "level"}
                value={limit === "level" ? 0 : from}
                onChange={(e) => start(Number(e.target.value))}
              >
                <option value={0}>С нуля</option>
                {goals
                  .filter(([lv]) => lv < level)
                  .map(([lv]) => (
                    <option key={lv} value={lv}>
                      По {lv}-й ур.
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Что считаем
              <select value={limit} onChange={(e) => choose(e.target.value)}>
                <option value="all">Все умения</option>
                <option value="level">Только {level}-й</option>
                <option value="instinct">Инстинкты</option>
                <option value="wolf">Огромный Волк</option>
              </select>
            </label>
          </div>
          <output className={s.costs} aria-live="polite">
            <b>{fmt(ordinary)} КР</b>
            <b>{improved} УКР</b>
          </output>
          <small>
            {limit === "level"
              ? "Только ступени на выбранном уровне."
              : from
                ? `Если все выбранные ступени по ${from}-й уже изучены.`
                : `До ${level}-го уровня включительно.`}{" "}
            КР — обычные Камни Рун, УКР — улучшенные. Книги и награды за уровни
            в расчёт не входят.
          </small>
        </div>
      </div>
      <details className={s.bill}>
        <summary>
          Расходы по умениям · осталось {left.length} из {rows.length}{" "}
          <ChevronDown size={17} />
        </summary>
        <p>
          Отметь изученные ранги, чтобы вычесть их из расчёта.{" "}
          {learned.length > 0 && (
            <button className={s.link} onClick={() => mark([])}>
              Сбросить отметки
            </button>
          )}
        </p>
        {rows.length ? (
          rows.map((row) => (
            <div key={row.join("-")}>
              <span>{row[0]} ур.</span>
              <strong>
                <label>
                  <input
                    type="checkbox"
                    checked={learned.includes(row.join("-"))}
                    onChange={(e) =>
                      mark(
                        e.target.checked
                          ? [...learned, row.join("-")]
                          : learned.filter((x) => x !== row.join("-")),
                      )
                    }
                  />{" "}
                  {row[1]} · {row[2]}
                </label>
              </strong>
              <b>{stonePrice(row)}</b>
            </div>
          ))
        ) : (
          <p>В этом диапазоне для выбранных умений камни не нужны.</p>
        )}
        <p>
          Расчёт RedPlay по{" "}
          <a
            href="https://l2farm.net/skills/main/wolf-waker"
            target="_blank"
            rel="noopener"
          >
            таблице L2Farm
          </a>
          . Часть ступеней сверена с карточками L2 Central.
        </p>
      </details>
    </section>
  );
}
export function SkillBook({ stage }: { stage: number }) {
  const level = goals[stage][0];
  const [selected, choose] = useState(0);
  const [choices, rank] = useState(() =>
    skills.map((sk) =>
      Math.max(0, sk.ranks.filter((r) => r.level <= level).length - 1),
    ),
  );
  const skill = skills[selected],
    index = choices[selected],
    current = skill.ranks[index];
  const price = costs.find(
    ([lv, name, r]) =>
      name === (skill.id === 31479 ? "Усиление Огромного Волка" : skill.name) &&
      lv === current.level &&
      r === index + 1,
  );
  return (
    <section id="skills" className={s.section}>
      <div className={s.head}>
        <h2>Ключевые умения</h2>
        <a href={"#runes"} className={s.link}>
          Расход камней <ArrowRight />
        </a>
      </div>
      <div className={s.book}>
        <div className={s.spells}>
          {skills.map((sk, i) => (
            <button
              key={sk.name}
              aria-pressed={i === selected}
              onClick={() => choose(i)}
            >
              {sk.icon ? (
                <img
                  src={`/portal/warg/${sk.icon}.png`}
                  width="42"
                  height="42"
                  alt=""
                />
              ) : (
                <span className={s.crossed}>
                  <Swords />
                </span>
              )}
              <span>
                {sk.name}
                <small>{sk.role}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        <div className={s.detail} key={skill.name}>
          <div className={s.head}>
            <h3>{skill.name}</h3>
            <b>
              <Timer size={16} />
              {current.duration}
            </b>
          </div>
          {skill.ranks.length > 1 && (
            <div
              className={s.rankPick}
              role="group"
              aria-label="Уровень умения"
            >
              {skill.ranks.map((r, i) => (
                <button
                  key={r.level}
                  aria-pressed={i === index}
                  aria-label={`Уровень умения ${i + 1}`}
                  onClick={() =>
                    rank(choices.map((old, j) => (j === selected ? i : old)))
                  }
                >
                  {roman[i]}
                </button>
              ))}
            </div>
          )}
          <div aria-live="polite">
            {skill.icon && (
              <div className={s.req}>
                {[
                  `С ${current.level}-го ур.`,
                  price && stonePrice(price),
                  current.mp && current.mp + " MP",
                  current.ore && current.ore + " ед. Руды Души",
                ]
                  .filter(Boolean)
                  .join("  ·  ")}
              </div>
            )}
            <ul>
              {current.effects.map((stat) => (
                <li key={stat}>{stat}</li>
              ))}
            </ul>
            {skill.cooldown && (
              <div className={s.base}>Базовый откат — {skill.cooldown}</div>
            )}
          </div>
          <p>{skill.note}</p>
          <div className={s.links}>
            {skill.id && (
              <a
                className={s.link}
                target="_blank"
                rel="noopener"
                href={`https://l2central.info/main/skills/wolf_waker/${skill.id}_${index + 1}_0.html`}
              >
                L2 Central <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Gear({
  mode,
  change,
  me,
}: {
  mode: number;
  change: (n: number) => void;
  me?: Bridge;
}) {
  const [slot, select] = useState(-1);
  const logs = me?.store.gear || [];
  const name = "Варг · " + builds[mode];
  const values = Object.fromEntries(
    equipment.map((it) => [it.slot, it.values[mode]]),
  );
  const server = me?.profile.edition === 1 ? me.profile.server : "";
  const saved = logs.some(
    (g) =>
      g.edition === 1 &&
      g.hero === "warg" &&
      g.server === server &&
      g.name === name &&
      Object.keys(values).every((k) => g.values[k] === values[k]),
  );
  function save() {
    if (!me?.ready || saved || logs.length >= 30) return;
    me.put({
      gear: [
        {
          id: crypto.randomUUID(),
          name,
          hero: "warg",
          edition: 1,
          day: dateKey(),
          values,
          server,
        },
        ...logs,
      ],
    });
  }
  return (
    <section id="gear-notes" className={s.section}>
      <div className={s.head}>
        <h2>Экипировка</h2>
        <Switcher mode={mode} change={change} />
      </div>
      <p>
        {mode
          ? "Сначала посмотри, сколько времени Варг проводит без «Силы Инстинкта». Если баф уже держится постоянно, сравни варианты на урон."
          : "Ориентир для первого выхода на спот. Начни с того, что уже есть у персонажа. Открой слот, чтобы увидеть, когда стоит менять предмет."}
      </p>
      <div className={s.gear}>
        {equipment.map(({ slot: key, icon, hint, values }, i) => (
          <div key={key}>
            <button
              onClick={() => select(slot === i ? -1 : i)}
              aria-expanded={slot === i}
              aria-controls={"slot-" + i}
            >
              <img
                src={icon.startsWith("/") ? icon : assets + icon + ".png"}
                width="42"
                height="42"
                alt=""
              />
              <span>
                <small>{key}</small>
                {values[mode]}
              </span>
              <ChevronDown size={18} />
            </button>
            <div id={"slot-" + i} hidden={slot !== i}>
              <p>{hint}</p>
            </div>
          </div>
        ))}
      </div>
      <div className={s.actions}>
        {saved ? (
          <span role="status" className={s.link}>
            <Check />
            Сборка сохранена
          </span>
        ) : logs.length >= 30 ? (
          <span>В коллекции уже 30 сборок. Освободи место в конструкторе.</span>
        ) : me?.failed ? (
          <span>Сохранение временно недоступно</span>
        ) : (
          <button disabled={!me?.ready} className={s.primary} onClick={save}>
            <Bookmark size={17} />
            Сохранить на устройстве
          </button>
        )}
        <a className={s.link} href={workshop + "#gear"}>
          Мои сборки <ArrowRight />
        </a>
      </div>
    </section>
  );
}

function Progress() {
  return (
    <section id="progress" className={s.section}>
      <div className={s.head}>
        <h2>Как настроить автоохоту</h2>
        <Clip
          id="c96NT_2_MO8"
          at={51}
          label="Варг в сравнении классов · 0:51"
        />
      </div>
      <div className={s.twins}>
        <div>
          <h3>Первый выход на спот</h3>
          {[
            [
              "01",
              "Поставь обычную атаку",
              "Выбери два инстинкта и включи «Боевую Готовность». Начни с ближнего поиска целей. Для базовой охоты хватает игровых настроек.",
            ],
            [
              "02",
              "Посмотри на соседних мобов",
              "Под «Штормом Когтей» держи их перед собой. Под «Жестоким Штормом» проверь, на скольких целях вокруг Варга появились метки.",
            ],
            [
              "03",
              "Проверь, куда ушёл Варг",
              "Если через минуту Варг уже у соседней пачки, замени «Лунный Прыжок». В группе начни с «Зоны Волка» и проверь дистанцию до бафера.",
            ],
          ].map(([n, title, note]) => (
            <div className={s.points} key={n}>
              <b>{n}</b>
              <div>
                <strong>{title}</strong>
                <small>{note}</small>
              </div>
            </div>
          ))}
        </div>
        <div>
          <h3>Что усиливать дальше</h3>
          <p>
            <strong>Видишь промахи?</strong> Сравни точность под «Силой
            Инстинкта» и без неё. Если промахи появляются только в паузе,
            сначала посчитай, сколько секунд нужно убрать.
          </p>
          <p>
            <strong>Попадаешь, но долго бьёшь?</strong> В ветке Берсерка
            посмотри узлы на физическую атаку, мощность и крит обычной атаки. В
            брошь Лавианроз попробуй Рубин и Красный Кошачий Глаз.
          </p>
          <p>
            <strong>Не переживаешь первую пачку?</strong> Прикрой вход «Прочной
            Шкурой». Если после каждого отката снова приходится спасаться,
            проверь защиту от стихии и уменьши число мобов.
          </p>
          <a className={s.link} href={paths[5]}>
            Как работает атрибут <ArrowRight />
          </a>
        </div>
      </div>
      <details className={s.bill}>
        <summary>
          От создания персонажа до 110-го уровня <ChevronDown size={17} />
        </summary>
        <section className={w.route}>
          {[
            [
              "1–75",
              "Квесты на профессию",
              "Иди по стартовой цепочке. Для группы мобов перед собой включи «Шторм Когтей». Когда между целями приходится бегать, добавь «Лунный Прыжок».",
            ],
            [
              "76–99",
              "Первые пачки",
              "На 76-м попробуй «Жестокий Шторм» с «Зоной Волка». Если собираешь слишком много, с 85-го переключись на «Усиленную Метку» и разбирай мобов по одному.",
            ],
            [
              "100–105",
              "Долина Безмолвия или Каменоломня Повстанцев",
              "В Долине нужна защита от тьмы, в Каменоломне от огня. Проверь обе зоны с одной сборкой. Если теряешь больше на банках, чем поднимаешь, вернись на Равнины Неистовства.",
            ],
            [
              "106–110",
              "Затерянный Холм, Лес Зеркал, Остров Аллигаторов",
              "Подготовь защиту от земли для Холма. В Лесу понадобится ещё и тьма, а на Острове проверь воду. Переходи дальше, когда за те же десять минут получаешь больше опыта или чистой адены.",
            ],
          ].map(([range, heading, copy]) => (
            <div key={range} className={s.points}>
              <b>{range}</b>
              <div>
                <strong>{heading}</strong>
                <small>{copy}</small>
              </div>
            </div>
          ))}
        </section>
      </details>
    </section>
  );
}
function Timing() {
  const [wait, setWait] = usePart("cooldown", "72"),
    [enchant, setEnchant] = usePart("extension", 0);
  const cd = Number(wait),
    valid = cd > 0 && cd <= 3600,
    seconds = 60 + enchant,
    delta = Number((seconds - cd).toFixed(2));
  return (
    <section id="cooldown" className={s.section}>
      <div className={s.twins}>
        <div className={s.calc}>
          <h2>Сила Инстинкта без пауз</h2>
          <p>
            Баф длится минуту. Введи полный откат в секундах сразу после
            применения под своими бафами. Для примера взяли 72 секунды.
          </p>
          <div className={s.inputs}>
            <label>
              Откат, сек.
              <input
                value={wait}
                min={0.01}
                max={3600}
                step={0.01}
                type="number"
                inputMode="decimal"
                onChange={(e) =>
                  setWait(
                    e.target.valueAsNumber >= 0
                      ? String(e.target.valueAsNumber)
                      : "",
                  )
                }
              />
            </label>
            <label>
              Заточка на «Время»
              <select
                value={enchant}
                onChange={(e) => setEnchant(Number(e.target.value))}
              >
                {Array.from({ length: 21 }, (_, i) => (
                  <option key={i} value={i}>
                    +{i} · {60 + i} сек.
                  </option>
                ))}
              </select>
            </label>
          </div>
          <output aria-live="polite" data-gap={valid && delta < 0}>
            {valid ? (
              <>
                <strong>
                  {delta < 0
                    ? "Перерыв " + fmt(-delta) + " сек."
                    : delta === 0
                      ? "Без запаса"
                      : "Запас " + fmt(delta) + " сек."}
                </strong>
                {cd > 80
                  ? "Даже с +20 останется пауза. Сократи откат ещё на " +
                    fmt(Number((cd - 80).toFixed(2))) +
                    " сек."
                  : cd <= 60
                    ? "Заточка на время для этого отката не нужна."
                    : "Для непрерывного бафа нужна заточка от +" +
                      Math.ceil(cd - 60) +
                      " без учёта задержки применения."}
              </>
            ) : (
              "Введи откат больше нуля и до 3 600 секунд."
            )}
          </output>
        </div>
        <div className={s.test}>
          <h2>Проверка на споте</h2>
          {[
            [
              SlidersHorizontal,
              "Зафиксируй условия",
              "Один спот, одинаковые бафы, расходники и радиус автоохоты.",
            ],
            [
              Timer,
              "Два захода по 10 минут",
              "Первый заход с «Зоной Волка», второй с «Усиленной Меткой». Между заходами вернись в точку старта.",
            ],
            [
              ChartNoAxesColumn,
              "Сравни результат",
              "Посчитай опыт, убитых мобов и чистую адену. Отметь, сколько раз Варг вышел из радиуса бафера.",
            ],
          ].map(([Icon, label, text]) => (
            <div className={s.reason} key={String(label)}>
              <Icon />
              <div>
                <strong>{String(label)}</strong>
                <p>{String(text)}</p>
              </div>
            </div>
          ))}
          <a className={s.link} href={workshop + "#farm"}>
            Записать замер <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  );
}
const cases = [
  [
    "Убегает",
    "Смени скрытый инстинкт",
    "Убери «Лунный Прыжок», включи ближний поиск и проверь, не уводят ли Варга одиночные мобы за пределы спота.",
    "builds",
    "Выбрать пару",
  ],
  [
    "Промахи",
    "Поймай момент, когда пропал баф",
    "Сравни точность на одной цели до и после окончания «Силы Инстинкта». Если промахи остаются под бафом, попробуй спот уровнем ниже.",
    "cooldown",
    "Рассчитать паузу",
  ],
  [
    "Гибнет",
    "Хватает ли времени на убийство?",
    "«Запах Крови» лечит за убийство. Если HP уходит раньше, проверь нужную стихию защиты и попробуй тяжёлую броню.",
    "equipment",
    "Сравнить броню",
  ],
  [
    "Бьёт одного",
    "Проверь сектор и метки",
    "Под «Штормом Когтей» зайди с края пачки. Под «Жестоким Штормом» встань ближе к центру и включи «Зону Волка».",
    "builds",
    "К инстинктам",
  ],
  [
    "Мало урона",
    "Проверь оружие и заряды",
    "Посмотри, расходуются ли Заряды Души и есть ли атака стихией на кастетах. Сверь бонусы к обычной атаке на своей ступени бафа.",
    "skills",
    "Сверить эффекты",
  ],
];
export function Spots() {
  const [index, pick] = useState(
    zones.findIndex((z) => z[0] === "Долина Безмолвия"),
  );
  const [attack, setAttack] = useState("");
  const [defense, setDefense] = useState<Record<string, string>>({});
  const [issue, select] = useState(0);
  const [, level, atk, def, elements] = zones[index];
  const [, title, text, chapter, action] = cases[issue];
  function field(
    label: string,
    goal: number,
    value: string,
    update: (v: string) => void,
  ) {
    const n = Number(value),
      left = goal - n;
    const invalid =
      value !== "" && (!Number.isInteger(n) || n < 0 || n > 99999);
    return (
      <label key={label}>
        <span>{label}</span>
        <b>
          <span>Цель </span>
          {fmt(goal)}
        </b>
        <input
          aria-label={label}
          type="number"
          inputMode="numeric"
          min="0"
          max="99999"
          step="1"
          value={value}
          placeholder="Мой АТТ"
          onChange={(e) => update(e.target.value)}
        />
        <output data-done={value !== "" && !invalid && left <= 0}>
          {invalid
            ? "От 0 до 99 999"
            : value === ""
              ? "—"
              : left > 0
                ? "Нужно ещё " + fmt(left)
                : left === 0
                  ? "Цель достигнута"
                  : "Запас " + fmt(-left)}
        </output>
      </label>
    );
  }
  return (
    <section className={s.section} id="spots">
      <div className={s.head}>
        <h2>Где фармить соло</h2>
        <a href={paths[5] + "#chapter-10"} className={s.link}>
          Калькулятор АТТ <ArrowRight />
        </a>
      </div>
      <div className={s.spotGrid}>
        <div className={s.zone}>
          <label>
            Локация и уровень монстров
            <select
              value={index}
              onChange={(e) => pick(Number(e.target.value))}
            >
              {zones.map(([name, lv], i) => (
                <option key={name} value={i}>
                  {lv} · {name}
                </option>
              ))}
            </select>
          </label>
          <div className={s.att}>
            {field("Атака стихией", atk, attack, setAttack)}
            {elements.map((el) =>
              field("Защита · " + el, def, defense[el] || "", (v) =>
                setDefense({ ...defense, [el]: v }),
              ),
            )}
          </div>
          <small>
            Ориентиры RedPlay для монстров {level}-го уровня уже включают запас
            в 230 АТТ. Впиши параметры персонажа под бафами. Пробовать спот
            можно и с недобором. Если на кастетах нет атрибута, сначала проверь
            урон в бою.
          </small>
        </div>
        <div>
          <h3>Что мешает фарму?</h3>
          <div
            role="group"
            className={s.options}
            aria-label="Проблема на охоте"
          >
            {cases.map(([label], i) => (
              <button
                key={label}
                aria-pressed={i === issue}
                onClick={() => select(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div key={title} className={s.reveal} aria-live="polite">
            <strong>{title}</strong>
            <p>{text}</p>
            <a href={"#" + chapter} className={s.link}>
              {action}
              <ArrowRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
type Props = { me?: Bridge; items: Entry[]; all: Video[]; loading: string };
const ids = [31457, 31458, 31466, 31459, 31460, 31465, 31461];
const order = [31473, 31472, 31451, 31479, ...ids, 31453, 31454];
const library = [
  ...order.map((id) => book.find((x) => x.id === id)!),
  ...book.filter((x) => !order.includes(x.id)),
];
const bill = costs.map(([, name, r, kr, ukr]) => ({
  id: book.find((x) => x.name === name)!.id,
  r,
  kr,
  ukr,
}));
export function Warg(props: Props) {
  return (
    <BuildProvider hero="warg">
      <WargPage {...props} />
    </BuildProvider>
  );
}
function WargPage({ me, items, all, loading }: Props) {
  const { idx, pick, version } = useBuild();
  const [[main, extra], pair] = usePart<number[]>("instincts", [1, 2]);
  const [wait] = usePart("cooldown", "72"),
    [extension] = usePart("extension", 0);
  const presets = [
    ...scenarios.map(([name, i, j]) => ({ name, i: Number(i), j: Number(j) })),
    { name: "Волчий Удар", i: 0, j: 6 },
  ];
  let active = presets.findIndex((x) => x.i === main && x.j === extra);
  if (active < 0) {
    active = presets.length;
    presets.push({ name: "Моя пара", i: main, j: extra });
  }
  const sets = presets.map(({ name, i, j }) => ({
    name,
    seq: [ids[i], ids[j], 31473],
    reserve: [31479, 31475, 31474, 31508],
    note: advice[i][j - 2][1],
    expense:
      "Инстинкты включи вручную. Макрос обновляет два усиления. На «Силу Инстинкта Варга» нужна Руда Души × 15.",
    macro: [31472, 31473],
  }));

  const [mode, change] = useState(0);
  const [stage, setStage] = useState(2);
  const featured = ["JHy1sIdwW48", "NjbH_usdWS0", "c96NT_2_MO8"];
  const priority = (v: Video) =>
    featured.includes(v.id) ? featured.indexOf(v.id) : featured.length;
  const films = all
    .filter(
      (v) =>
        has(v, 1) && (heroMatch(v.title, "warg") || featured.includes(v.id)),
    )
    .sort((a, b) => priority(a) - priority(b));
  const docs = items.filter(
    (a) =>
      a.versions.includes(1) &&
      (heroMatch(a.title, "warg") ||
        a.parts.some((p) => heroMatch(p.name, "warg"))),
  );
  return (
    <div className={[s.page, w.wolf].join(" ")}>
      <Hero mine={me?.profile.edition === 1 && me.profile.hero === "Варг"} />
      <Instincts />
      <details className={s.bill}>
        <summary>
          Как меняются инстинкты с уровнем <ChevronDown size={17} />
        </summary>
        <section className={w.scale}>
          {(
            [
              [
                "Шторм Когтей",
                "Целей в секторе",
                [1, 90, 103, 109, 115, 119],
                ["3", "6", "7", "8", "9", "10"],
              ],
              [
                "Жестокий Шторм",
                "Урон по меткам от физ. атаки",
                [1, 90, 103, 109, 115, 119],
                ["90%", "92%", "94%", "96%", "98%", "100%"],
              ],
              [
                "Усиленная Метка",
                "Доп. урон от физ. атаки",
                [85, 95, 104, 110, 116, 120],
                ["60%", "62%", "64%", "66%", "68%", "70%"],
              ],
              [
                "Запах Крови",
                "Восстановление HP за убийство",
                [40, 95, 104, 110, 116, 120],
                ["2%", "3%", "4%", "5%", "6%", "7%"],
              ],
            ] as const
          ).map(([name, description, levels, values]) => (
            <div key={String(name)}>
              <strong>{String(name)}</strong>
              <small>{String(description)}</small>
              <dl>
                {levels.map((level, i) => (
                  <div key={level}>
                    <dt>{level} ур.</dt>
                    <dd>{values[i]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </section>
        <p>
          Верхняя строка показывает уровень персонажа, на котором открывается
          ступень. У «Зоны Волка» с каждой ступенью растёт радиус. «Лунный
          Прыжок» и «Волчий Удар» изучаются один раз.
        </p>
      </details>
      <RunePlan stage={stage} setStage={setStage} />
      <div className={s.tools}>
        <ClassSkills
          mode={active}
          onMode={(n) => pair([presets[n].i, presets[n].j])}
          book={library}
          costs={bill}
          sets={sets}
          facts={{}}
          base="/portal/warg/"
        />
        <details className="class-library">
          <summary>Расход MP, длительность и откат усилений</summary>
          <SkillBook key={stage} stage={stage} />
        </details>
        <section id="equipment">
          <h2>Экипировка Варга</h2>
          <div className={s.tiers}>
            {["Старт", "Средний", "Высокий"].map((x, i) => (
              <button
                type="button"
                key={x}
                aria-pressed={i === idx}
                onClick={() => pick(i)}
              >
                {x}
              </button>
            ))}
          </div>
          <p>
            {
              [
                "Воитель и пять частей Почёта. Если мобы окружают Варга, начни с «Жестокого Шторма» и «Зоны Волка». Если не успеваешь лечиться, попробуй «Шторм Когтей» и «Запах Крови».",
                "Воитель Безмятежного +15 и тяжёлый Левиафан +8. В броши Большие камни 5-го уровня. Сравни число убийств под метками и при ударе по сектору.",
                "Кровавый Воитель Безмятежного +30 и тяжёлый Кровавый Левиафан +10. Для одиночной цели сравни «Усиленную Метку» и «Волчий Удар» при одинаковых усилениях.",
              ][idx]
            }
          </p>
          <div className={w.pair}>
            {[main, extra].map((n) => (
              <span key={n}>
                <img
                  width={30}
                  height={30}
                  alt=""
                  src={assets + ids[n] + ".webp"}
                />{" "}
                {instincts[n].name}
              </span>
            ))}
            <a href="#builds">Сменить пару ↑</a>
          </div>
          <p>
            В ссылку войдут оба инстинкта, экипировка, AP, Почёт и{" "}
            <a href="#cooldown">замер отката</a>{" "}
            {wait ? wait + " сек." : "без значения"} с заточкой на «Время» +
            {extension}.
          </p>
          <BuildBar />
          <Inventory
            key={idx + "-" + version}
            idx={idx}
            slots={[
              "Кастеты и символ",
              "Тяжёлая броня",
              "Бижутерия",
              "Артефакты",
              "Татуировки",
            ]}
            notes={[
              "Кастеты нужны для инстинктов. Символ даёт прибавку к физической атаке через «Владение Защитой Варга».",
              "На 120-м уровне «Владение Тяжелой Броней Варга» VIII даёт −10% к времени перезарядки. Этот эффект зависит от пассивного умения, а бонусы комплекта — от его частей и заточки.",
              "Сравни частоту критов с «Усилением Огромного Волка» и без него.",
              "",
              "Для автоохоты в первую очередь проверь физическую атаку и мощность обычных атак. Третий слот можно использовать для сравнения характеристик.",
            ]}
          />
        </section>
        <details className="class-library">
          <summary>Памятка по слотам и стартовые наборы</summary>
          <Gear mode={mode} change={change} me={me} />
        </details>
        <Abilities />
        <section id="honor">
          <HonorPlanner />
        </section>
      </div>
      <Progress />
      <Timing />
      <Spots />
      <Roadmap warg />
      <details className="class-library">
        <summary>Все материалы по Варгу</summary>
        <div id="media">
          {films.length ? (
            <Videos videos={films} heading="Варг в Main" />
          ) : (
            <div className={s.section}>
              <h2>Варг в Main</h2>
              <Clip label="Начать за Варга · 3:19" />
              {me?.failed && <p>Видеокаталог временно недоступен.</p>}
            </div>
          )}
        </div>
        <section id="articles" className={s.section}>
          <h2>Публикации по классу</h2>
          {loading && <p>{loading}</p>}
          {docs.length > 0 ? (
            <List entries={docs} />
          ) : (
            <a className={s.link} href={guide}>
              Прокачка до 105-го <ArrowRight />
            </a>
          )}
          <div className={s.more}>
            {[
              [paths[9] + "#chapter-5", "Кем начать на Руне"],
              [guide, "Прокачка до 105-го уровня"],
              [paths[5], "Атрибут стихий"],
              ["/lineage-2/classes/main/samurai", "Самурай в Main"],
              ["#media", "Видео о Варге"],
              ["#spots", "Подбор спота"],
            ].map(([href, label]) => (
              <a key={href} href={href}>
                {label}
                <ArrowRight size={17} />
              </a>
            ))}
          </div>
        </section>
      </details>
      <section className={s.section}>
        <details className={s.bill}>
          <summary>
            Источники и методика <ChevronDown size={17} />
          </summary>
          <p>
            Часть рангов сверена с сохранёнными карточками{" "}
            <a
              target="_blank"
              rel="noopener"
              href="https://l2central.info/main/skills/wolf_waker/31473_1_0.html"
            >
              L2 Central
            </a>{" "}
            а стоимость изучения — по{" "}
            <a
              target="_blank"
              rel="noopener"
              href="https://l2farm.net/skills/main/wolf-waker"
            >
              таблице L2Farm
            </a>
            . В расчётах учитываются только Камни Рун. Если часть умений уже
            выучена выборочно, проверь список расходов по ступеням.
          </p>
          <p>
            Варианты охоты и экипировки основаны на{" "}
            <a href={guide}>прокачке семи классов RedPlay</a> и{" "}
            <a
              target="_blank"
              rel="noopener"
              href="https://forums.goha.ru/showthread_0_1_t1437535"
            >
              гайде по старту на GoHa
            </a>
            . Доступность временных предметов зависит от сервера и событий.
            Сравни сборки на своём споте под одинаковыми бафами.
          </p>
        </details>
      </section>
    </div>
  );
}
