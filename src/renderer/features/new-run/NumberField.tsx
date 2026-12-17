interface NumberFieldProps {
  label: string;
  hint: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export function NumberField({ label, hint, value, max, onChange }: NumberFieldProps) {
  return (
    <label>
      {label}
      <input
        type="number"
        required
        min={1}
        max={max}
        value={value || ''}
        onChange={(event) => onChange(event.target.valueAsNumber || 0)}
      />
      <small>{hint}</small>
    </label>
  );
}
