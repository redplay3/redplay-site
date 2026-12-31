/* eslint-disable @next/next/no-img-element */
"use client";
import { usePart } from "../main-equipment/build-fields";
import { useRef, useState } from "react";
import { GearEditor, ActiveSet } from "../main-equipment/editor";
import { AccessoryRecap } from "../main-equipment/accessory-editor";
import { items } from "./spectral-items";
import { Crystal, Socket, type useUpgrades } from "./spectral-upgrades";
import { Talismans } from "../main-equipment/talismans";
import s from "./class-atlas.module.css";
type Item = keyof typeof items;
const src = "/portal/spectral/";
const gems: Item[][] = [
  ["sapphire", "diamond", "pearl", "opal", "emerald", "eye"],
  ["sapphire", "opal", "eye", "diamond", "pearl", "emerald"],
  ["eye", "sapphire", "opal", "emerald", "diamond", "pearl"],
];
import { useJewels, GemPanel } from "./spectral-gems";
export function Inventory({
  idx,
  model,
}: {
  idx: number;
  model: ReturnType<typeof useUpgrades>;
}) {
  const [weapon, armor, jewels, , dyes] = model.lists,
    [chosen, select] = useState<Item>(weapon[0]),
    [pvp, mode] = usePart("pvp", false);
  const info = useRef<HTMLDivElement>(null);
  function inspect(k: Item) {
    select(k);
    requestAnimationFrame(() => {
      const el = info.current;
      if (
        el &&
        window.innerWidth <= 900 &&
        el.getBoundingClientRect().bottom > window.innerHeight
      )
        el.scrollIntoView({
          block: "nearest",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
    });
  }
  const lineup: Item[] = model.physical
    ? ["ruby", "redEye", "opal", "diamond", "pearl", "emerald"]
    : gems[idx];
  const stone = lineup.map((k) => (pvp && k === "emerald" ? "amethyst" : k));
  const group: Item[] = model.physical
    ? ["lion", "twins", "archer", "aries", pvp ? "taurus" : "virgo"]
    : ["fish", "crab", "scorp", "aries", pvp ? "taurus" : "virgo"];
  const kit = useJewels(idx),
    active = kit.get(chosen);
  const badge = (k: Item) => kit.get(k)?.badge ?? model.grade(k);
  const label = (k: Item) =>
    [kit.get(k)?.name ?? model.visual(k)[1], badge(k)]
      .filter(Boolean)
      .join(" · ");
  const slot = (k: Item) => (
    <button
      type="button"
      key={k}
      aria-pressed={chosen === k}
      data-improved={kit.get(k)?.improved || undefined}
      title={label(k)}
      aria-label={label(k)}
      onClick={() => inspect(k)}
    >
      <img
        src={src + (kit.get(k)?.file ?? model.visual(k)[0]) + ".png"}
        alt=""
      />
      {badge(k) && <b>{badge(k)?.replace("Ур. ", "Ур.")}</b>}
    </button>
  );
  const row = (name: string, keys: Item[]) => (
    <div className={s.strip}>
      <span>{name}</span>
      <div>{keys.map(slot)}</div>
    </div>
  );
  return (
    <>
      <div className={s.inventory}>
        <div className={s.column}>
          <div className={s.body}>
            <div>{[...weapon, ...armor].map(slot)}</div>
            <div>{jewels.map(slot)}</div>
          </div>
          {model.gear.accessory(chosen) ? (
            <AccessoryRecap
              model={model.gear}
              open={(id) => inspect(id as Item)}
            />
          ) : (
            <ActiveSet model={model.gear} />
          )}
          {(chosen === "mer" || chosen === "tersi") && (
            <div className={s.recap}>
              <strong>Эффекты в сборке</strong>
              {!model.honorWeapon && (
                <Socket item={weapon[0]} model={model} open={inspect} />
              )}
              <Socket item={armor[0]} model={model} open={inspect} />
              <span>Значения Терси показаны для одной части доспехов.</span>
            </div>
          )}
        </div>
        <div className={s.tray}>
          <div className={s.switch}>
            {["Фарм", "PvP"].map((name, i) => (
              <button
                key={i}
                aria-pressed={Number(pvp) === i}
                onClick={() => {
                  mode(!!i);
                  select(i ? "amethyst" : "emerald");
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {row(kit.heading(stone), stone)}
          {row(kit.heading(group), ["seed", ...group])}
          <Talismans
            key={model.gear.revision}
            model={model.gear}
            idx={idx}
            open={chosen === "bracelet"}
            onOpen={() => select("bracelet")}
          />
          <a href="#artifacts" className={s.bookLink}>
            <img
              alt=""
              width={36}
              height={36}
              src={src + model.visual("artifact")[0] + ".png"}
            />
            <span>{label("artifact")}</span>
            <b>›</b>
          </a>
          {row("Татуировки", dyes)}
          {row("Кристаллы Души и ЛС · оружие и доспехи", [
            "mer",
            "tersi",
            "lsWeapon",
            "lsArmor",
          ])}
          {chosen !== "bracelet" && (
            <div ref={info} className={s.preview} aria-live="polite">
              <div>
                <img
                  width={42}
                  height={42}
                  alt=""
                  src={src + (active?.file ?? model.visual(chosen)[0]) + ".png"}
                />
                <b>{label(chosen)}</b>
              </div>
              {active ? (
                <GemPanel entry={active} />
              ) : chosen === "mer" || chosen === "tersi" ? (
                <Crystal model={model} id={chosen} start={model.honorWeapon} />
              ) : (
                <>
                  <GearEditor model={model.gear} id={chosen} />
                  {(model.gear.accessory(chosen)
                    ? model.gear.read(chosen)!.lines
                    : model.describe(chosen)
                  ).map((x) => (
                    <div key={x}>{x}</div>
                  ))}
                  <Socket model={model} item={chosen} open={inspect} />
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {model.warg ? (
        <details>
          <summary>Как усилить обычные атаки Варга</summary>
          <p>
            Начни с Рубина и Красного Кошачьего Глаза. Льва поставь в основную
            ячейку. Близнецы повышают шанс обычного крита, Стрелец — его силу.
            Проверь частоту критов между усилениями.
          </p>
          <p>
            На оружии сравни Каина «Могущество» и «Погибель». Если критов мало,
            попробуй «Фокусировку». Для PvP в этой сборке Аметист и Телец
            заменяют Изумруд и Деву.
          </p>
        </details>
      ) : model.physical ? (
        <details>
          <summary>Как подобрать камни и агатионов</summary>
          <p>
            Рубин усиливает заряды души. Под «Знамением» проверь частоту критов
            без «Решимости». Если крит редкий, сравни Близнецов и Каина
            «Фокусировка». Если почти каждый удар критический, проверь Стрельца
            и «Погибель».
          </p>
          <p>
            Лев в основной ячейке повышает скорость атаки. Овен усиливает атаку
            оружия, Дева даёт бонус к опыту и SP. В PvP здесь меняются Изумруд и
            Дева на Аметист и Тельца. «Применить ко всем» меняет и запасные
            предметы.
          </p>
        </details>
      ) : (
        <>
          <details>
            <summary>Как заполнить брошь и браслеты</summary>
            <p>
              {
                [
                  "На старте используй доступные уровни. Начни с Сапфира первого уровня, остальные добавляй по мере открытия ячеек.",
                  "В средней сборке стоят Большие камни 5-го уровня. Начни с Сапфира и Опала. Если выживаешь с запасом, следующим проверь Синий Кошачий Глаз.",
                  "В высокой сборке стоят камни исключительного качества 10-го уровня. При стабильных критах сравни Синий Кошачий Глаз с Сапфиром. Один усиливает крит, другой — заряды.",
                ][idx]
              }{" "}
              Порядок слева направо — мой приоритет покупки. У одинаковых камней
              работает сильнейший.
            </p>
            <p>
              На старте стоят обычные агатионы +5, на среднем бусте — улучшенные
              +5, на высоком — улучшенные +10. Выбери предмет, чтобы поменять
              его качество и уровень. Кнопка «Применить ко всем» меняет и
              запасной предмет для второго режима.
            </p>
            <p>
              В основную ячейку левого браслета поставь Рыб. Остальные брелоки
              дают только дополнительный эффект. В правом браслете сначала
              проверь Бенира 12 и Сайху 8. В режиме PvP в примере я меняю
              Изумруд на Аметист и Деву на Тельца.
            </p>
          </details>
          <details>
            <summary>Бижутерия, Кристаллы Души и ЛС</summary>
            <p>
              В Кольце Искателя Истины уже есть магическая атака и сила
              магического крита. У Кольца Ангела бонусы зависят от заточки.
              Сравни их на своём уровне модификации. У Динайн выбери одно
              улучшение. Кристаллы Души Масии и Евы настраиваются отдельно. Для
              колец и серёг учитывай правую (R) и левую (L) ячейки.
            </p>
            <p>
              У Безмятежного две обычные ячейки и одна особая. В обычной сравни
              магическую атаку Мермедена с силой магического крита. Под
              физическими мобами для доспехов пригодится Терси. Это разные виды
              кристаллов.
            </p>
            <p>
              Для ЛС проверь название камня зачарования и список возможных
              эффектов у кузнеца. На оружии сравнивай магическую атаку и
              мощность магических умений, если они доступны для твоего камня. На
              броне ищи защиту от преобладающего на споте урона. Не сбрасывай
              рабочий эффект без запаса на повторные попытки.
            </p>
          </details>
        </>
      )}
    </>
  );
}
