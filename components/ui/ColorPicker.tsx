import { THEME_COLORS } from '@/lib/types';

interface ColorPickerProps {
  selected: string;
  onChange: (color: string) => void;
  usedColors?: string[];
}

export default function ColorPicker({
  selected,
  onChange,
  usedColors = [],
}: ColorPickerProps) {
  return (
    <div className="form-group">
      <span className="form-label">Theme</span>
      <div className="color-picker-grid" role="radiogroup" aria-label="Theme colour">
        {THEME_COLORS.map((c) => {
          const isUsed = usedColors.includes(c.value) && c.value !== selected;
          return (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={selected === c.value}
              aria-label={`${c.label}${isUsed ? ' (already used)' : ''}`}
              disabled={isUsed}
              className={`color-picker-btn ${selected === c.value ? 'selected' : ''} ${
                isUsed ? 'opacity-30 cursor-not-allowed' : ''
              }`}
              style={{ background: c.value }}
              onClick={() => onChange(c.value)}
            />
          );
        })}
      </div>
    </div>
  );
}
