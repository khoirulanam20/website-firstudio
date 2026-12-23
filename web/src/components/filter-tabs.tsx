"use client";

export function FilterTabs({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onSelect: (key: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-6 overflow-x-auto [scrollbar-width:none] lg:gap-8">
      {options.map((option) => {
        const active = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.key)}
            className={`-outline-offset-2! shrink-0 border-b-2 pt-1 pb-3.5 text-[15px] leading-[19px] transition-colors ${
              active ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
