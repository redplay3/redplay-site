/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { skills, gearFacts, honor, leviathan } from "./spectral-facts";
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
        На все 12 умений уйдёт <b>648 обычных и 9 улучшенных камней</b>. Если
        часть уже изучена, выбери диапазон и раскрой нужное умение. Можно убрать
        отдельные ранги или всё умение. КР и УКР не взаимозаменяемы. Для каждого
        ранга нужен только указанный тип камня. Стрелка показывает изменение
        относительно предыдущего ранга.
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
const items = {
  head: ["bm_armor_circlet_i00", "Диадема Почёта"],
  hands: ["bm_polyne_r99_1_robe_gloves", "Перчатки Почёта"],
  feet: ["bm_polyne_r99_1_robe_shoes", "Ботинки Почёта"],
  head8: ["armor_circlet_i00", "Усиленная диадема Левиафана", "+8"],
  hands8: ["armor_t903_g_i00", "Усиленные перчатки Левиафана", "+8"],
  feet8: ["armor_t903_b_i00", "Усиленные ботинки Левиафана", "+8"],
  head10: ["armor_circlet_i00", "Кровавая диадема Левиафана", "+10"],
  hands10: ["armor_t903_g_i00", "Кровавые перчатки Левиафана", "+10"],
  feet10: ["armor_t903_b_i00", "Кровавые ботинки Левиафана", "+10"],
  start: ["bm_the_mace_of_hero_i01", "Заклинатель Почёта"],
  sigil: ["bm_polyne_r99_1_robe_sigil", "Символ Почёта"],
  robe: ["bm_polyne_r99_1_robe_upbody", "Туника Почёта"],
  legs: ["bm_polyne_r99_1_robe_downbody", "Штаны Почёта"],
  cloak: ["cloak_noblesse2_i00", "Плащ Почёта"],
  necklace: ["honors_necklace", "Благословенное ожерелье Почёта"],
  ring: ["honors_ring", "Благословенное кольцо Почёта"],
  bracelet: ["etc_rbracelet_a_i02", "Стальной браслет"],
  benir: ["etc_allstat_talisman_i02", "Талисман Бенира", "Ур. 1"],
  benir12: ["etc_allstat_talisman_i02", "Талисман Бенира", "Ур. 12"],
  sayha: ["bm_sayhas_talisman", "Талисман Сайхи", "Ур. 8"],
  artifact: ["artifact_book_02", "Исключительная Книга Артефактов"],
  wand: [
    "weapon_r110_onehand_magic_blunt_i00",
    "Заклинатель Безмятежного",
    "+15",
  ],
  levi: ["weapon_r110_sigil", "Символ Левиафана"],
  robe8: ["armor_t903_u_i00", "Усиленная туника Левиафана", "+8"],
  legs8: ["armor_t903_l_i00", "Усиленные штаны Левиафана", "+8"],
  valakas: ["accessory_necklace_of_valakas_i00", "Ожерелье Валакаса"],
  dye: ["bm_dye_magic", "Эратона · Маг. атака", "Ур. 1"],
  staff: [
    "weapon_r110_twohand_magic_blunt_i00",
    "Кровавое Возмездие Безмятежного",
    "+30",
  ],
  robe10: ["armor_t903_u_i00", "Кровавая туника Левиафана", "+10"],
  legs10: ["armor_t903_l_i00", "Кровавые штаны Левиафана", "+10"],
  sapphire: ["etc_bm_jewel_sapphire_i00", "Сапфир", "Ур. 5"],
  eye: ["bm_jewel_blue_catseye", "Синий Кошачий Глаз", "Ур. 5"],
  power: [
    "bm_dye_magical_skill_power",
    "Эратона · Мощность маг. умений",
    "Ур. 1",
  ],
  crit: [
    "bm_dye_magical_critical_damage",
    "Эратона · Сила маг. крита",
    "Ур. 1",
  ],
};
const loadouts: (keyof typeof items)[][][] = [
  [
    ["start", "sigil"],
    ["head", "robe", "legs", "hands", "feet", "cloak"],
    ["necklace", "ring"],
    ["bracelet", "benir"],
    ["dye"],
  ],
  [
    ["wand", "levi"],
    ["head8", "robe8", "legs8", "hands8", "feet8"],
    ["valakas"],
    ["benir12", "sayha", "artifact"],
    ["dye"],
  ],
  [
    ["staff"],
    ["head10", "robe10", "legs10", "hands10", "feet10"],
    ["valakas", "sapphire", "eye"],
    ["benir12", "sayha", "artifact"],
    ["dye", "power", "crit"],
  ],
];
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
  const thresholds = idx === 0 ? honor : leviathan.slice(0, idx === 1 ? 7 : 9);
  return (
    <div className={s.loadout}>
      <small>
        Нажми на предмет, чтобы посмотреть его характеристики и условия действия
        бонусов.
      </small>
      {loadouts[idx].map((list, i) => {
        const pick = picks[i];
        return (
          <div key={slots[i]} className={s.gearRow}>
            <h4>{slots[i]}</h4>
            <div className={s.pieces}>
              {list.map((k) => {
                const [file, title, grade] = items[k];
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
                <strong>{items[pick].slice(1).join(" · ")}</strong>
                {gearFacts[pick].map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            )}
            <p>{notes[i]}</p>
            {i === 1 && (
              <div className={s.sets}>
                <h4>
                  {
                    [
                      "Магические доспехи Почёта",
                      "Усиленный магический комплект Левиафана +8",
                      "Кровавый магический комплект Левиафана +10",
                    ][idx]
                  }
                </h4>
                <div>
                  {idx
                    ? "Для бонусов нужны усиленные, кровавые, тёмные или предельные доспехи. Обычный Левиафан даже с заточкой их не даёт. Каждая следующая часть открывает ещё один эффект."
                    : "Надень диадему, тунику, штаны, перчатки и ботинки. Символ и плащ не заменяют ни одну из пяти частей."}
                </div>
                {thresholds.map(([name, desc], j) => (
                  <div key={name}>
                    {j === 4 && <h4>Заточка всех пяти частей</h4>}
                    <div className={s.bonus}>
                      <b>{name}</b>
                      <span>{desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
