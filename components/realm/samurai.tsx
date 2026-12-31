/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronRight,
  ChevronDown,
  Copy,
  Crosshair,
  Minus,
  Plus,
  Shield,
  Sword,
  Swords,
  Timer,
  BookOpen,
  SlidersHorizontal,
  ListTree,
  ChartNoAxesColumn,
} from "lucide-react";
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
import book from "./samurai-book.json";
import { costs } from "./samurai-tables";
import paths from "@/lib/portal/paths.json";
import {
  type Entry,
  type Video,
  type Bridge,
  heroMatch,
  has,
  dateKey,
} from "@/lib/realm/model";
import { Videos, List } from "./shared";
import {
  Clip,
  SkillBook,
  RunePlan,
  GearNotes,
  Spots,
  GuideFrame,
} from "./samurai-guide";
import { builds, equipment, macro } from "./samurai-data";
import s from "./samurai.module.css";

const assets = "/portal/samurai/",
  guide = paths[1];
const classIndex = "/#classes";
const workshop = "?view=tools";
const sections = [
  ["builds", "Сборки"],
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
    <nav className={s.nav} aria-label="На странице Самурая">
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
            Разделы Самурая
          </option>
          {sections.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        data-choose-class="Самурай"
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
        <strong>Самурай</strong>
      </div>
      <div className={s.hero}>
        <div className={s.scenery} />
        <div className={s.sun} />
        <img
          className={s.character}
          fetchPriority="high"
          src={assets + "samurai.webp"}
          alt=""
          width="840"
          height="840"
        />
        <div className={s.copy}>
          <div className={s.kicker}>Lineage 2 Main</div>
          <h1>Самурай</h1>
          <div className={s.traits}>
            <span>
              <Sword />
              Одноручный меч
            </span>
            <span>
              <Shield />
              Лёгкая броня
            </span>
            <span>
              <Swords />
              Массовый урон
            </span>
          </div>
          <div id="class-score-top" />
          <p>
            Одним ударом задевает всю пачку. Под «Знамением» можно бить дальних
            мобов прямо с места.
          </p>
          <div className={s.actions}>
            <a href={guide} className={s.primary}>
              <BookOpen size={18} />
              Читать гайд
            </a>
            <Clip label="Смотреть · 13:01" className={s.watch} />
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
function Macro() {
  const [status, set] = useState("");
  const code = useRef<HTMLElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(macro);
      set("Скопировано");
    } catch {
      if (code.current) {
        const range = document.createRange();
        range.selectNodeContents(code.current);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
      set("Скопируй выделение");
    }
  }
  return (
    <div className={s.macro}>
      <code ref={code}>{macro}</code>
      <button onClick={copy} aria-live="polite">
        {status === "Скопировано" ? <Check /> : <Copy />}
        {status || "Копировать"}
      </button>
    </div>
  );
}
function Builds({
  mode,
  change,
}: {
  mode: number;
  change: (n: number) => void;
}) {
  return (
    <section className={s.split} id="builds">
      <div>
        <h2>Сборки для фарма</h2>
        <Switcher mode={mode} change={change} />
        <div className={s.reveal} key={mode}>
          {mode === 0 ? (
            <>
              <h3>Старт без «Знамения»</h3>
              <p>
                Поставь на автоохоту «Преследование» и «Маневр». Оба умения
                считаются обычными атаками. В экипировке усиливай их мощность и
                силу крита.
              </p>
              <Macro />
              <div className={s.links}>
                <Clip at={738} label="Макрос в игре" />
                <a href="#equipment">
                  Что надеть <ArrowRight />
                </a>
              </div>
            </>
          ) : (
            <>
              <h3>Автоатака с места</h3>
              <p>
                Возьми одноручный меч, включи «Знамение» и отключи обе строки
                макроса. Выбери дальнего моба. Если он в радиусе атаки, Самурай
                ударит с места.
              </p>
              <div className={s.tip}>
                <Timer />
                На втором уровне умения сравни два таймера под обычными бафами.
                Так поймёшь, стоит ли тратить ещё два Улучшенных Камня Рун.
              </div>
              <div className={s.links}>
                <Clip at={695} label="Как это работает" />
                <a href="#cooldown">
                  Проверить откат <ArrowRight />
                </a>
              </div>
            </>
          )}
        </div>
      </div>
      <aside className={s.verdict}>
        <h2>Самурай в PvE</h2>
        <a className={s.ranks} href={paths[9] + "#chapter-6"}>
          <b>A</b>
          <span>Первый месяц</span>
          <ArrowRight />
          <b>S</b>
          <span>Готовая сборка</span>
        </a>
        <div className={s.reason}>
          <Plus />
          <div>
            <strong>Быстрый фарм групп</strong>
            <p>
              С 120-го уровня с постоянным «Знамением» быстрее разбирает
              разбросанные пачки.
            </p>
          </div>
        </div>
        <div className={s.reason}>
          <Minus />
          <div>
            <strong>Зависит от перезарядки</strong>
            <p>
              На старте Варгу нужно меньше Камней Рун. Самурай теряет время на
              перебежках, пока «Знамение» перезаряжается.
            </p>
          </div>
        </div>
        <a className={s.link} href={paths[9] + "#chapter-6"}>
          Как Самурай выходит в S-тир <ArrowRight />
        </a>
      </aside>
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
  const name = "Самурай · " + builds[mode];
  const values = Object.fromEntries(
    equipment.map((it) => [it.slot, it.values[mode]]),
  );
  const server = me?.profile.edition === 1 ? me.profile.server : "";
  const saved = logs.some(
    (g) =>
      g.edition === 1 &&
      g.hero === "samurai" &&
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
          hero: "samurai",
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
    <section id="legacy-gear" className={s.section}>
      <div className={s.head}>
        <h2>Экипировка</h2>
        <Switcher mode={mode} change={change} />
      </div>
      <p>
        {mode
          ? "Вариант для стабильного «Знамения». Если смена предмета оставляет тебя без бафа, верни бонус к перезарядке."
          : "Стартовый комплект из гайда. Открой слот, чтобы посмотреть заточку, кристаллы и варианты замены."}
      </p>
      <div className={s.gear}>
        {equipment.map(({ slot: key, icon, at, hint, values }, i) => (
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
              <Clip label="В выпуске" at={at} />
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
      <GearNotes />
    </section>
  );
}

function Progress() {
  return (
    <section id="progress" className={s.section}>
      <div className={s.head}>
        <h2>Куда вложить очки</h2>
        <Clip label="Разбор" at={120} />
      </div>
      <div className={s.twins}>
        <div>
          <h3>Почёт · 12 очков</h3>
          <GuideFrame name="Распределение 12 очков Почёта" art="honor" />
          {[
            ["6/6", "Атака", "+19% к физической атаке"],
            [
              "4/4",
              "Владение оружием",
              "+100 к атаке стихий, +100 к физической и магической атаке оружия",
            ],
            ["2/2", "Третий ряд", "+14% к мощности всех атак"],
          ].map(([n, label, text]) => (
            <div key={label} className={s.points}>
              <b>{n}</b>
              <div>
                <strong>{label}</strong>
                <small>{text}</small>
              </div>
            </div>
          ))}
        </div>
        <div>
          <h3>Берсерк · ключевые узлы</h3>
          <GuideFrame name="Ветка Берсерка в сборке RedPlay" art="berserk" />
          <p>
            Начни с физической атаки 3/3 и атаки стихий 2/3. Если на споте есть
            промахи, сначала поправь точность.
          </p>
          <p>
            Для обычных атак возьми шанс крита 2/2, силу крита 3/3 и мощность
            4/4. Последний узел даёт +9%.
          </p>
          <p>
            «Рвение Берсерка» у меня 3/3. Два очка в перезарядку дают −3%. Если
            «Знамение» держится с запасом, попробуй их перераспределить.
          </p>
          <a className={s.link} href={guide + "#chapter-5"}>
            Схема из гайда <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  );
}
function Timing() {
  const [effect, buff] = useState("47"),
    [wait, cool] = useState("31");
  const gap = Number(effect) - Number(wait);
  const valid = [effect, wait].every(
    (n) =>
      n !== "" &&
      Number(n) >= 0 &&
      Number(n) <= 3600 &&
      Number.isInteger(Number(n)),
  );
  return (
    <section id="cooldown" className={s.section}>
      <div className={s.twins}>
        <div className={s.calc}>
          <h2>Хватает ли отката?</h2>
          <p>
            Посмотри оба таймера «Знамения» в один момент. Введи остаток времени
            в секундах. В примере с Руны на III ступени осталось 47 секунд бафа
            и 31 до готовности.
          </p>
          <div className={s.inputs}>
            {["До конца эффекта", "До готовности"].map((text, i) => (
              <label key={text}>
                {text}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={3600}
                  value={i ? wait : effect}
                  onChange={(e) => (i ? cool : buff)(e.target.value)}
                />
              </label>
            ))}
          </div>
          <output aria-live="polite" data-gap={valid && gap < 0}>
            {valid ? (
              <>
                <strong>
                  {gap > 0
                    ? "Запас " + gap + " сек."
                    : gap < 0
                      ? "Перерыв " + -gap + " сек."
                      : "Без запаса"}
                </strong>
                {gap > 0
                  ? "Умение будет готово до окончания эффекта."
                  : gap < 0
                    ? "Проверь кристалл Шилен, бонус лёгкого комплекта Левиафана +8 и срок талисмана Маммона. До следующего применения Самурай будет бить вблизи."
                    : "Следи за задержкой повторного применения."}
              </>
            ) : (
              "Введи целые числа от 0 до 3 600."
            )}
          </output>
          <div className={s.links}>
            Примеры{" "}
            <button
              onClick={() => {
                buff("47");
                cool("31");
              }}
            >
              47 и 31
            </button>
            <button
              onClick={() => {
                buff("19");
                cool("28");
              }}
            >
              19 и 28
            </button>
          </div>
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
              "Сначала запусти макрос, затем обычную атаку под «Знамением». Между заходами вернись в точку старта.",
            ],
            [
              ChartNoAxesColumn,
              "Сравни результат",
              "Посчитай опыт, убитых мобов и чистую адену. На плотном споте макрос может выиграть даже при хорошем откате.",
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
type Props = { me?: Bridge; items: Entry[]; all: Video[]; loading: string };
const sets = [
  {
    name: "Фарм с рывками",
    seq: [31539, 31537, 31536],
    reserve: [31540, 31541, 31543],
    macro: [31537, 31536],
    note: "Обнови «Фуринказан». В макросе оставь два рывка. «Преследование» подведёт к цели, «Маневр» заденет соседей. Оба удара считаются обычными атаками.",
    expense: "На «Преследование» уходит 1 ед. Руды Души за применение.",
  },
  {
    name: "Под «Знамением»",
    seq: [31539, 31541, 31540, 31544],
    reserve: [31542, 31543],
    macro: [],
    note: "Встань так, чтобы доставать до крайних мобов. «Пришествие» добавит урон по соседям. Если приходится бегать, сначала проверь, не закончилось ли «Знамение».",
    expense:
      "На «Пришествие», «Решимость» и «Знамение» уходит по 15 ед. Руды Души.",
  },
];
const order = [31544, 31537, 31536, 31539, 31541, 31540, 31526, 31524];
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
export function Samurai(props: Props) {
  return (
    <BuildProvider hero="samurai">
      <SamuraiPage {...props} />
    </BuildProvider>
  );
}
function SamuraiPage({ me, items, all, loading }: Props) {
  const { idx, pick, version } = useBuild();
  const [mode, change] = usePart("mode", 0);
  const [stage, setStage] = useState(3);
  const films = all.filter((v) => has(v, 1) && heroMatch(v.title, "samurai"));
  const docs = items.filter(
    (a) =>
      a.versions.includes(1) &&
      (heroMatch(a.title, "samurai") ||
        a.parts.some((p) => heroMatch(p.name, "samurai"))),
  );
  return (
    <div className={s.page}>
      <Hero mine={me?.profile.edition === 1 && me.profile.hero === "Самурай"} />
      <Builds mode={mode} change={change} />
      <RunePlan stage={stage} setStage={setStage} />
      <div className={s.tools}>
        <ClassSkills
          mode={mode}
          onMode={change}
          book={library}
          costs={bill}
          sets={sets}
          facts={{}}
          base="/portal/samurai/"
        />
        <details className="class-library">
          <summary>Длительность, расход MP и откат по уровням</summary>
          <SkillBook key={stage} stage={stage} />
        </details>
        <section id="equipment">
          <h2>Экипировка Самурая</h2>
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
                "Резак и лёгкая броня Почёта. Не снимай символ, пока сравниваешь урон с «Перехватом Меча».",
                "Резак Безмятежного +15. Проверь, открывается ли бонус к откату от пяти частей Левиафана +8. В броши стоят Большие камни 5-го уровня.",
                "Кровавый Резак Безмятежного +30, камни исключительного качества и улучшенные агатионы. Для фарма под «Знамением» сравни силу крита и физическую атаку.",
              ][idx]
            }
          </p>
          <BuildBar />
          <Inventory
            key={idx + "-" + version}
            idx={idx}
            slots={[
              "Меч и символ",
              "Лёгкая броня",
              "Бижутерия",
              "Артефакты",
              "Татуировки",
            ]}
            notes={[
              "Для «Мастера Катаны» нужен одноручный меч. Символ открывает бонусы «Перехвата Меча».",
              "У Левиафана откат сокращается на 10%, когда все пять частей заточены хотя бы на +8.",
              "Сравни шанс и силу обычного крита без «Решимости».",
              "",
              "Для «Маневра» и «Преследования» важна мощность обычных атак. Краска на мощность физ. умений эти два удара не усиливает.",
            ]}
          />
        </section>
        <details className="class-library">
          <summary>Экипировка из видео и заметки по слотам</summary>
          <Gear mode={mode} change={change} me={me} />
        </details>
        <Abilities />
        <section id="honor">
          <HonorPlanner />
          <p>
            В Main старые способности сертификации дуал-класса заменила ветка
            «Почёт». Её очки распределяются отдельно от AP.
          </p>
        </section>
        <details className="class-library">
          <summary>Почёт и Берсерк в записи RedPlay</summary>
          <Progress />
        </details>
      </div>
      <Timing />
      <Spots />
      <Roadmap samurai />
      <details className="class-library">
        <summary>Все материалы по Самураю</summary>
        <div id="media">
          {films.length ? (
            <Videos videos={films} heading="Самурай в Main" />
          ) : (
            <div className={s.section}>
              <h2>Самурай в Main</h2>
              <Clip label="Смотреть гайд · 13:01" />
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
              Самурай с нуля <ArrowRight />
            </a>
          )}
          <div className={s.more}>
            {[
              [paths[9] + "#chapter-10", "Кем начать на Руне"],
              [paths[8] + "#chapter-3", "Варг или Самурай до 105-го"],
              [paths[5], "Атрибут стихий"],
              ["/lineage-2/main/updates/replica", "Обновление Replica"],
              ["/lineage-2/classes/main/warg", "Варг в Main"],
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
    </div>
  );
}
