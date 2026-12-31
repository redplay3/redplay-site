"use client";
import { useState, useEffect } from "react";
import { ClassSkills } from "./class-skills";
import book from "./spectral-book.json";
import costs from "./spectral-runes.json";
import { skills } from "./spectral-facts";
import s from "./class-atlas.module.css";
const sets = [
  {
    name: "Одна цель",
    seq: [11395, 11356],
    reserve: [11302, 11274],
    note: "Начни с «Зова Проклятия». Если цель падает с одного «Гнева Теней», оставь только его. У «Зова» есть радиус, поэтому рядом с лишней пачкой сразу бей «Гневом».",
    expense:
      "Зов расходует 1 ед. Руды Духов. Лечение и барьер оставь на отдельных клавишах.",
    macro: [11395, 11356],
  },
  {
    name: "Пачка",
    seq: [11263, 11395, 11365],
    reserve: [11267, 11309],
    note: "Выбери цель в середине группы. «Созвать» режет защиту, «Зов» усиливает входящие криты. Распятие оставляй, только если мобы успевают добежать.",
    expense:
      "Зов и Распятие вместе расходуют 6 ед. Руды Духов. Без Распятия экономишь 5 за цикл.",
    macro: [11263, 11395, 11365],
  },
  {
    name: "Тяжёлый спот",
    seq: [11263, 11365, 11356],
    reserve: [11310, 11302, 11299, 11274],
    note: "Замедли пачку и добей ближайшего моба. Если слуги теряют HP одновременно, проверь «Последнее Разделение Боли». Баланс жизни выравнивает здоровье, поэтому сначала посмотри на HP хозяина.",
    expense:
      "Распятие расходует 5 ед. руды. Ещё 2 нужны для ручного «Баланса Жизни Слуги».",
    macro: [11263, 11365, 11356],
  },
  {
    name: "Рейдовый босс",
    seq: [11395, 11356],
    reserve: [31151, 11349, 11391, 11310],
    note: "До боя призови слуг и обнови усиления. Согласуй с группой момент для «Престижа». Проверь, проходит ли ослабление на босса. Если нет, оценивай «Зов» по урону и команде Дьяволице.",
    expense:
      "«Престиж Теней» и «Зов Теней» требуют по 10 ед. руды. В повторяемый макрос они не входят.",
    macro: [11395, 11356],
  },
];
const ordered = [11395, 11263, 11356, 11365, 34725, 31436, 11391, 31151];
const library = [
  ...ordered.map((id) => book.find((x) => x.id === id)!),
  ...book.filter((x) => !ordered.includes(x.id)),
];
export function Spellbook() {
  return (
    <ClassSkills
      book={library}
      sets={sets}
      costs={costs}
      facts={skills}
      base="/portal/spectral/"
    />
  );
}
export function Inherit({
  pair,
}: {
  pair: ReadonlyArray<readonly [string, number, number, number]>;
}) {
  return (
    <details>
      <summary>Что именно переходит от хозяина к слугам</summary>
      <table className={s.matrix}>
        <thead>
          <tr>
            <th scope="col">Твоя пара</th>
            {pair.map(([name], i) => (
              <th key={i} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Атака",
            "Защита",
            "Предел уровня",
            "Очки призыва",
            "Руда Духов за призыв",
          ].map((label, j) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {pair.map(([, lvl, atk, def], i) => (
                <td key={i}>
                  {
                    [
                      atk + "%",
                      def + "%",
                      lvl === 85 ? 100 : 130,
                      2,
                      lvl === 85 ? "Не указана" : "5 шт.",
                    ][j]
                  }
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Заряды Духа</th>
            <td colSpan={2}>Бонус хозяина</td>
          </tr>
          <tr>
            <th scope="row">Крит, откат, стихия, PvE</th>
            <td colSpan={2}>Отдельные коэффициенты не указаны</td>
          </tr>
        </tbody>
      </table>
      <p>
        {pair[0][0] === pair[1][0]
          ? "У обоих слуг одинаковые коэффициенты. Они применяются к каждому слуге отдельно."
          : "При замене первого слуги на второго разница в процентных пунктах составит " +
            [2, 3]
              .map((i) => {
                const diff = Number(pair[1][i]) - Number(pair[0][i]);
                return (
                  (diff > 0 ? "+" : "") +
                  diff +
                  (i === 2 ? " по атаке" : " по защите")
                );
              })
              .join(" и ") +
            "."}{" "}
        По этим коэффициентам нельзя вычислить итоговый урон.
      </p>
      {[
        [
          "Заряды Духа",
          "Действует бонус зарядов хозяина. Слуги не расходуют собственные Заряды Духа или Заряды Духа Зверя.",
        ],
        [
          "Баффы",
          "На призванных слуг действуют усиления Призывателя Веньо. Чужие баффы и передаваемые эффекты исключены.",
        ],
        [
          "Атака и защита",
          "База указывает общие коэффициенты. «Престиж Теней» на 5 минут передаёт дополнительные 15% атаки и 10% защиты. Точную формулу сложения база не приводит.",
        ],
        [
          "Маг. атака, крит, стихия, PvE и откат",
          "Для отдельных параметров нет подтверждённых коэффициентов. Не умножай бонус предмета на 1,15. Для проверки меняй одну вещь, заново призывай того же слугу и сравнивай его обычные удары без критов на одном виде мобов. Криты и интервал между умениями записывай отдельно.",
        ],
      ].map(([k, v]) => (
        <div className={s.line} key={k}>
          <b>{k}</b>
          <span>{v}</span>
        </div>
      ))}
    </details>
  );
}
const route = [
  [
    "105–109",
    "Волшебные Мегалиты Белефа · 104 → Затерянный Холм · 106 → Лес Зеркал · 108",
    "Начни с Баньши. Если одна погибает раньше конца пачки, проверь Фантома во втором слоте.",
  ],
  [
    "110–115",
    "Остров Аллигаторов · 110 → Кристальный Остров · 112 → Поля Безмолвия · 114",
    "Сравни обычное усиление II и максимальное I. На одной площадке замерь опыт и расход руды.",
  ],
  [
    "116–119",
    "Шепчущие Поля · 116 → Школа Полномочий · 118",
    "Если мобы стоят далеко, сравни дистанцию «Созвать» с мощностью. Считай время на перебежках.",
  ],
  [
    "120–125",
    "Долина Ящеров · 120 → Поле Брани · 122 → Кладбище Короля Змей · 124",
    "На одном месте замени Баньши Дьяволицей. Сравни число повторных призывов и расход лечения.",
  ],
  [
    "126–130",
    "Горячие Источники · 126 → Стена Аргоса · 128 → Тень Древа Жизни или Лагерь Ракшасов · 130",
    "Проверь, выдерживаешь ли две соседние группы. Если часто нужен барьер, вернись на предыдущий спот и сравни чистую адену.",
  ],
];
export function Route() {
  const [i, choose] = useState(1);
  return (
    <section id="route" className={s.atlas}>
      <h2>Где качаться с 105 до 130</h2>
      <div className={s.pills}>
        {route.map(([name], j) => (
          <button key={name} aria-pressed={j === i} onClick={() => choose(j)}>
            {name}
          </button>
        ))}
      </div>
      <h3>{route[i][1]}</h3>
      <p>{route[i][2]}</p>
      <small>
        Цифры у локаций — рекомендованные уровни из таблицы L2 Central,
        обновление №2919. Это ориентиры, а не условия входа. Сравни по 10 минут
        при одинаковых бафах и запасе энергии.
      </small>
    </section>
  );
}
export { Abilities } from "../main-equipment/ability-planner";
const tasks = [
  "Собрать пять частей магической брони",
  "Проверить символ и одноручный посох",
  "Изучить Максимальное Усиление Слуги I",
  "Заполнить книгу артефактов",
  "Собрать Бенира 12 и Сайху 8",
  "Сравнить Баньши и Дьяволицу на одном споте",
  "Проверить связку броши и агатионов",
  "Сравнить Заклинатель +15 и Возмездие +30",
];
const storage = "rp:class-plan:spectral-master";
export function Roadmap() {
  const [done, update] = useState<number[]>([]),
    [fail, warn] = useState(false);
  useEffect(() => {
    const sync = () => {
      try {
        const v = JSON.parse(localStorage.getItem(storage) || "[]");
        if (Array.isArray(v))
          update(tasks.map((_, i) => i).filter((i) => v.includes(i)));
      } catch {
        warn(true);
      }
    };
    const task = requestAnimationFrame(sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(task);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const next = tasks.find((_, i) => !done.includes(i));
  return (
    <section className={s.atlas} id="plan">
      <h2>Что улучшить следующим</h2>
      <div className={s.ap}>
        <div>
          <b>
            Моя Lineage 2 · {done.length} из {tasks.length}
          </b>
          <progress value={done.length} max={tasks.length} />
          {next || "План выполнен. Сравни фарм с первым замером."}
          <small>
            {fail
              ? "Хранилище недоступно. Отметки видны до обновления."
              : "Отметки хранятся в этом браузере. Вернуться к списку можно через «Моя Lineage 2»."}
          </small>
        </div>
        <div>
          {tasks.map((v, i) => (
            <label key={v}>
              <input
                type="checkbox"
                checked={done.includes(i)}
                onChange={() => {
                  const a = done.includes(i)
                    ? done.filter((j) => j !== i)
                    : [...done, i];
                  update(a);
                  try {
                    localStorage.setItem(storage, JSON.stringify(a));
                  } catch {
                    warn(true);
                  }
                }}
              />
              {v}
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
