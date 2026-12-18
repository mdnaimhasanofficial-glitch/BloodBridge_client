"use client";

/**
 * Pill-row filter tabs used above tables (All / Pending / In Progress /
 * Done / Canceled). Active pill uses the design's primary-container pink.
 */
export default function FilterTabs({ tabs, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`rounded-full px-4 py-2 text-label-lg transition-state duration-state ${
              active
                ? "bg-primary-container text-on-primary-container"
                : "bg-transparent text-secondary-text hover:bg-surface-container hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
