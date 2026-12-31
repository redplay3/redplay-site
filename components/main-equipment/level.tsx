import s from "./level.module.css";
export function Level({
  label,
  max,
  min,
  value,
  onChange,
  prefix,
}: {
  label: string;
  max: number;
  min: number;
  value: number;
  onChange: (v: number) => void;
  prefix: string;
}) {
  return (
    <div className={s.control}>
      <div className={s.head}>
        <span>{label}</span>
        <b>
          {prefix}
          {value}
        </b>
      </div>
      <div className={s.track}>
        <button
          type="button"
          aria-label={"Уменьшить · " + label}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          −
        </button>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(+e.target.value)}
        />
        <button
          type="button"
          aria-label={"Увеличить · " + label}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
