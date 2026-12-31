/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  ChevronDown,
  Swords,
  Timer,
  Play,
  ZoomIn,
  X,
} from "lucide-react";
import paths from "@/lib/portal/paths.json";
import { time } from "@/lib/realm/model";
import { skills, omen } from "./samurai-skills";
import { costs, zones } from "./samurai-tables";
import s from "./samurai.module.css";
const video = "W-MvpZu6t-s";
export function Clip({
  at = 0,
  label,
  className = s.link,
}: {
  at?: number;
  label: string;
  className?: string;
}) {
  return (
    <a
      className={className}
      data-play={video}
      data-cue=""
      data-start={at}
      href={`https://youtu.be/${video}?t=${at}`}
      target="_blank"
      rel="noopener"
    >
      <Play size={15} fill="currentColor" />
      {label}
      {at > 0 && " · " + time(at)}
    </a>
  );
}
const fmt = (n: number) => n.toLocaleString("ru-RU");
const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
const goals = [
  [
    105,
    "Первые покупки",
    "На 105-м «Преследование» II стоит 8 обычных Камней Рун. До первой дальней атаки ещё пять уровней. Оставь на панели оба умения из макроса.",
  ],
  [
    110,
    "Первый улучшенный камень",
    "С одноручным мечом попробуй «Знамение» I. За один УКР получишь 20 секунд дальней атаки. На «Баттодзюцу» уйдут два. Если камней мало, я бы пока отложил рывок.",
  ],
  [
    115,
    "Проверь вторую ступень",
    "Теперь дальняя атака держится 40 секунд. Сравни таймеры под бафами. За «Лишение Жизни» VIII просят 16 обычных камней. Я оставил VII, чтобы сначала усилить сразу несколько атак.",
  ],
  [
    120,
    "Минута дальней атаки",
    "За два УКР после второй ступени получишь ещё 20 секунд дальнего боя и +15% к силе крита обычных атак. Проверь, достаёшь ли следующую пачку без перебежки.",
  ],
  [
    124,
    "Когда брать четвёртую",
    "Бонус к физической атаке вырастет с +60% до +65%. Длительность останется прежней. Если между бафами были паузы, четвёртая ступень их не закроет.",
  ],
] as const;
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
  const [limit, choose] = useState(false);
  const [level, title, note] = goals[stage];
  const [learned, mark] = useState<string[]>([]);
  const rows = costs.filter(
    ([lv, name]) => lv > from && lv <= level && (!limit || name === omen.name),
  );
  const left = rows.filter((x) => !learned.includes(x.join("-")));
  const ordinary = left.reduce((n, row) => n + row[3], 0),
    improved = left.reduce((n, row) => n + row[4], 0);
  const price = costs
    .filter(([lv, name]) => lv <= level && name === omen.name)
    .reduce((n, row) => n + row[4], 0);
  const rank = omen.ranks[stage - 1];
  return (
    <section className={s.section} id="runes">
      <div className={s.head}>
        <h2>Камни Рун по уровням</h2>
        <Clip at={660} label="На что тратить УКР" />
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
              <img
                width="46"
                height="46"
                src={
                  stage
                    ? "/portal/samurai/s_avowed_pledge.png"
                    : "/portal/samurai/weapon_r110_onehand_sword_i01.png"
                }
                alt=""
              />
              <div>
                <small>
                  {stage ? "Знамение " + roman[stage - 1] : "Макрос автоохоты"}
                </small>
                <h3>{title}</h3>
              </div>
            </div>
            <p>{note}</p>
            {rank ? (
              <div className={s.stageStats}>
                <span>
                  <b>{rank.duration}</b>Дальний бой
                </span>
                <span>
                  <b>{rank.effects[1].split(" ")[0]}</b>Физ. атака
                </span>
                <span>
                  <b>{price} УКР</b>С нуля на умение
                </span>
              </div>
            ) : (
              <a href="#builds" className={s.link}>
                К макросу <ArrowRight />
              </a>
            )}
          </div>
        </div>
        <div className={s.budget}>
          <h3>Сколько камней отложить</h3>
          <div className={s.inputs}>
            <label>
              Что изучено
              <select
                value={from}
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
              <select
                value={limit ? "omen" : "all"}
                onChange={(e) => choose(e.target.value === "omen")}
              >
                <option value="all">Все умения</option>
                <option value="omen">Знамение</option>
              </select>
            </label>
          </div>
          <output className={s.costs} aria-live="polite">
            <b>{fmt(ordinary)} КР</b>
            <b>{improved} УКР</b>
          </output>
          <small>
            {from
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
          Отметь уже изученные ранги. Их стоимость вычтется из суммы выше.{" "}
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
          <p>На этом отрезке нет расходов по выбранному фильтру.</p>
        )}
        <p>
          Расчёт RedPlay по{" "}
          <a
            href="https://l2farm.net/skills/main/true-crow"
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
  const [selected, choose] = useState(stage === 0 ? 7 : 3);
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
      name === skill.name && lv === current.level && r === index + 1,
  );
  return (
    <section id="skills" className={s.section}>
      <div className={s.head}>
        <h2>Ключевые умения</h2>
        <a href={paths[1] + "#chapter-3"} className={s.link}>
          Порядок изучения <ArrowRight />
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
                  src={`/portal/samurai/${sk.icon}.png`}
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
                  skill.ore && skill.ore + " ед. Руды Души",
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
            {selected === 6 ? (
              <a className={s.link} href="#runes">
                Расход камней <ArrowRight />
              </a>
            ) : (
              <Clip at={skill.at} label="В выпуске" />
            )}
            {skill.id && (
              <a
                className={s.link}
                target="_blank"
                rel="noopener"
                href={`https://l2central.info/main/skills/true_crow/${skill.id}_${index + 1}_0.html`}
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

const extras = [
  {
    name: "Брошь",
    art: "brooch",
    at: 420,
    chapter: 8,
    title: "Первые два камня",
    text: "В Хейне сделай брошь и открой шесть ячеек. Первыми поставь рубин и красный кошачий глаз. В остальные у меня идут изумруд, опал, аквамарин и янтарь.",
    check:
      "Аквамарин помогает с откатом. Если на споте тяжело выжить, попробуй большой топаз. Против отрицательных эффектов пригодится гранат.",
  },
  {
    name: "Краски",
    art: "dyes",
    at: 200,
    chapter: 6,
    title: "Краски под обычные атаки",
    text: "Для рывков сначала посмотри краски Эратоны на физическую атаку и мощность обычных атак. На первом уровне каждая даёт +5% к своему показателю.",
    check:
      "На старте подойдут Маска Серении 5-го уровня и Диадема Почёта. Дальше смотри на Сияние Наследника и Радужную диадему.",
  },
  {
    name: "Серьги и рубаха",
    art: "earrings",
    at: 360,
    chapter: 8,
    title: "Почему второй кристалл не работает",
    text: "У меня в серьгах стоят кристаллы Масии и Евы. Проверь букву в названии. Нужна пара L и R. Два одинаковых L не дадут двойного эффекта.",
    check:
      "В рубахе я оставляю +8% к силе крита обычных атак. За +10% или +15% есть смысл идти, когда остаётся адена на повторные попытки.",
  },
  {
    name: "Броня",
    art: "armor",
    at: 244,
    chapter: 6,
    title: "Как сэкономить на зачаровании",
    text: "На брюках я оставил +2% к физической атаке, на сапогах +50 к атаке стихий. Если вещь уже помогает на твоём споте, сначала закрой пустые слоты.",
    check:
      "Из кристаллов подойдёт Терси 7-го уровня на физическую атаку или силу крита обычных атак. Для пояса на старте хватит Генезиса.",
  },
  {
    name: "Талисманы",
    art: "amulets",
    at: 493,
    chapter: 9,
    title: "Когда закончится Маммон",
    text: "У талисмана Маммона срок 30 дней. Если вчера хватало перезарядки, а сегодня Самурай начал бегать между мобами, проверь дату окончания.",
    check:
      "Из постоянных вариантов посмотри Небесный, Эпический, Древо и Семь Печатей. Талисман Бенира можно взять с 12-го уровня, следующая цель — 16-й.",
  },
  {
    name: "Артефакты",
    art: "artifacts",
    at: 540,
    chapter: 10,
    title: "Что ставить в книгу",
    text: "В атаку бери физическую атаку, атаку стихией и силу обычного крита. В баланс добавь шанс крита. Для защиты пригодятся физическая и магическая защита.",
    check:
      "В поддержку я беру скорость, «Гнев Вампира» и бонус опыта. Для гомункула смотрю прибавку к физической атаке. У меня Радужный Водяной Ари.",
  },
  {
    name: "Коллекции",
    art: "collections",
    at: 607,
    chapter: 10,
    title: "С чего начать коллекции",
    text: "«Смертельная атака» усиливает крит обычных атак, «Мощная атака» повышает их мощность. При нехватке атрибута проверь «Ожерелье Архангела».",
    check:
      "В «Забытой силе» для урона развивай «Физическую атаку», «Мастера» и «Специалиста». Для защиты проверь «Стихийную защиту» и «Защитную броню».",
  },
];
export function GuideFrame({ name, art }: { name: string; art: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const src =
    (art === "collections" ? "/portal/samurai/" : "/articles/samurai-main/") +
    art +
    ".webp";
  return (
    <>
      <button
        className={s.plate}
        aria-label={"Увеличить кадр — " + name}
        onClick={() => dialog.current?.showModal()}
      >
        <img loading="lazy" width="1440" height="810" src={src} alt={name} />
        <ZoomIn />
      </button>
      <dialog
        aria-label={name}
        ref={dialog}
        className={s.preview}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <button
          aria-label="Закрыть кадр"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <img loading="lazy" width={1440} height={810} alt={name} src={src} />
      </dialog>
    </>
  );
}
export function GearNotes() {
  const [tab, change] = useState(0);
  const item = extras[tab];
  return (
    <div className={s.extras}>
      <h3>Детали сборки с Руны</h3>
      <div role="group" className={s.options} aria-label="Детали сборки">
        {extras.map((x, i) => (
          <button
            key={x.name}
            aria-pressed={tab === i}
            onClick={() => change(i)}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className={s.illustrated} key={item.name}>
        <GuideFrame name={item.name} art={item.art} />
        <div className={s.reveal}>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <p>{item.check}</p>
          <div className={s.links}>
            <Clip label="Смотреть" at={item.at} />
            <a href={paths[1] + "#chapter-" + item.chapter}>
              Читать в гайде <ArrowRight />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
const cases = [
  [
    "Промахи",
    "Проверь физическую точность",
    "Посмотри на удары под «Решимостью» и «Пришествием», затем дождись окончания бафов. Если промахи вернулись, добери постоянную точность. В своей ветке Берсерка я оставил 0/2 только потому, что на моём споте попадал стабильно.",
    4,
  ],
  [
    "Мало критов",
    "Проверь шанс без «Решимости»",
    "Самураю нужен шанс крита обычных атак. Его можно добрать в зачаровании бижутерии и агатионом Близнецов. Если и без бафа почти каждый удар критический, попробуй Стрельца на силу крита.",
    4,
  ],
  [
    "Слабый урон",
    "Прочитай строку зачарования",
    "«Преследование» и «Маневр» усиливает крит обычных атак. Бонус к криту физических умений здесь не подходит. Сверь атрибут оружия с локацией, потом сравни мощность обычных атак и физическую атаку.",
    4,
  ],
  [
    "Бегает за мобами",
    "Проверь радиус и время бафа",
    "Выбери цель в стороне и включи «Знамение» с одноручным мечом. Если Самурай бьёт с места, но потом снова бежит, сравни таймеры. Если бежит сразу, выбери цель поближе и проверь радиус автоохоты.",
    3,
  ],
  [
    "Часто погибает",
    "Начни с защиты от стихии",
    "Сверь защиту с атакой мобов в выбранной локации. Проверь физическую и магическую защиту, запас HP. Сравни защиту до и после смены агатиона. Если приходится часто возвращаться, сравни опыт на споте ниже.",
    9,
  ],
] as const;
export function Spots() {
  const [index, pick] = useState(
    zones.findIndex((z) => z[0] === "Долина Ящеров"),
  );
  const [attack, setAttack] = useState("");
  const [defense, setDefense] = useState<Record<string, string>>({});
  const [issue, select] = useState(0);
  const [, level, atk, def, elements] = zones[index];
  const [, title, text, chapter] = cases[issue];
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
            можно и с недобором.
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
            {issue === 3 ? (
              <a className={s.link} href="#cooldown">
                Сравнить таймеры <ArrowRight />
              </a>
            ) : (
              <a className={s.link} href={paths[1] + "#chapter-" + chapter}>
                Разбор в гайде <ArrowRight />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
