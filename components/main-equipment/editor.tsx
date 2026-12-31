import { AccessoryEditor } from "./accessory-editor";
import { Level } from "./level";
import { isArmor, type useEquipment } from "./equipment";
import s from "./editor.module.css";
type Model = ReturnType<typeof useEquipment>;
export function GearEditor({ id, model }: { id: string; model: Model }) {
  const x = model.read(id);
  if (!x) return null;
  const armor = isArmor(x.slot);
  return (
    <div className={s.editor}>
      {x.options.length > 1 && (
        <label>
          Заменить предмет
          <select
            value={x.slug}
            onChange={(e) => model.change(id, e.target.value, x.value)}
          >
            {x.options.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.title}
                {o.tier === "L" ? " · L" : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      {x.max > x.min ? (
        <Level
          label={x.rank ? "Уровень предмета" : "Заточка предмета"}
          value={x.value}
          prefix={x.rank ? "Ур. " : "+"}
          min={x.min}
          max={x.max}
          onChange={(value) => model.change(id, x.slug, value)}
        />
      ) : (
        <small>Модификация недоступна</small>
      )}
      {armor && (
        <button
          type="button"
          onClick={() => model.change(id, x.slug, x.value, true)}
        >
          Надеть весь комплект {x.badge}
        </button>
      )}
      {x.twoHand && <small>Двуручное оружие занимает ячейку символа.</small>}
      <AccessoryEditor model={model} id={id} />
      {model.modified && (
        <button type="button" className={s.reset} onClick={model.reset}>
          Вернуть исходную экипировку
        </button>
      )}
    </div>
  );
}
export function ActiveSet({ model }: { model: Model }) {
  const { summary, bonuses, notes } = model.setInfo;
  return (
    <div data-set-summary className={s.set} aria-live="polite">
      <strong>{summary}</strong>
      {bonuses.map(([key, value]) => (
        <div key={key}>
          <b>{key}</b>
          <span>{value}</span>
        </div>
      ))}
      {notes.map((n) => (
        <small key={n}>{n}</small>
      ))}
    </div>
  );
}
