interface SliderProps {
  id: string;
  label: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  label,
  value,
  disabled = false,
  onChange,
}: SliderProps) {
  return (
    <div className="setting-row">
      <label htmlFor={id} className="setting-row__label">
        {label}
      </label>
      <div className="slider-control">
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="brass-slider"
        />
        <span className="slider-control__value">{value}%</span>
      </div>
    </div>
  );
}
