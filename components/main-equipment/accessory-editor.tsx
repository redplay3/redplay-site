/* eslint-disable @next/next/no-img-element */
import { Level } from "./level";
import type { useEquipment } from "./equipment";
import s from "./editor.module.css";
type Model = ReturnType<typeof useEquipment>;
export function AccessoryEditor({ model, id }: { model: Model; id: string }) {
  const entry = model.accessory(id);
  if (!entry) return null;
  const {
    recipe,
    price,
    effect,
    options,
    stones,
    title,
    setting,
    update,
    warning,
  } = entry;
  return (
    <div className={s.inlays}>
      <strong>{title} · Улучшения</strong>
      {recipe && (
        <details className={s.recipe}>
          <summary>Как получить · Ранг L</summary>
          <p>{recipe.source}</p>
          {recipe.materials.map(([name, count]) => (
            <div key={name} className={s.stat}>
              <span>{name}</span>
              <b>{count}</b>
            </div>
          ))}
          <small>Стоимость по патчноутам Main № {recipe.patch}</small>
        </details>
      )}
      {warning && <small>{warning}</small>}
      {options.length > 0 && (
        <label>
          Улучшение у Динайн
          <select
            aria-label="Улучшение у Динайн"
            value={setting.dinayn}
            onChange={(e) => update({ dinayn: +e.target.value })}
          >
            <option value={0}>Без улучшения</option>
            {options.map((line, i) => (
              <option value={i + 1} key={line}>
                {line.split(":")[0]}
              </option>
            ))}
          </select>
          <small>
            Селенит ×{price[0]} · Сила Гигантов ×{price[1]}
          </small>
          {effect && <b>{effect.split(": ").at(-1)}</b>}
        </label>
      )}
      {stones.map(({ key, name, file, property, level, stats }) => (
        <div key={key} className={s.inlay}>
          <button
            type="button"
            aria-pressed={level > 0}
            onClick={() => update({ [key]: level ? 0 : 1 })}
          >
            <img
              width={34}
              height={34}
              src={"/portal/spectral/" + file + ".png"}
              alt=""
            />
            <span>
              Кристалл Души {name}
              <small>{property}</small>
            </span>
            <b>{level ? "Снять" : "Вставить"}</b>
          </button>
          {level > 0 && (
            <>
              <Level
                label={"Кристалл Души " + name}
                min={1}
                max={10}
                value={level}
                prefix="Ур. "
                onChange={(value) => update({ [key]: value })}
              />
              {stats.map(([k, v]) => (
                <div className={s.stat} key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </>
          )}
        </div>
      ))}
      {!stones.length && (
        <small>
          Для этого предмета нет подтверждённых ячеек Кристаллов Души.
        </small>
      )}
    </div>
  );
}
export function AccessoryRecap({
  model,
  open,
}: {
  model: Model;
  open: (id: string) => void;
}) {
  return (
    <div className={s.set}>
      <strong>Бижутерия</strong>
      {model.jewelry.map((id) => {
        const x = model.read(id)!,
          entry = model.accessory(id)!;
        return (
          <button
            type="button"
            key={id}
            className={s.row}
            onClick={() => open(id)}
          >
            <img
              alt=""
              width={35}
              height={35}
              src={"/portal/spectral/" + x.file + ".png"}
            />
            <span>
              {x.title} {x.badge}
              <small>
                {[
                  entry.title.includes("·") ? entry.title.split(" · ")[1] : "",
                  entry.effect?.split(":")[0],
                  ...entry.stones
                    .filter((a) => a.level)
                    .map((a) => "КД " + a.name + " " + a.level),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </span>
            <b>›</b>
          </button>
        );
      })}
    </div>
  );
}
