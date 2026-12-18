"use client";

/**
 * Pill-row filter tabs used above tables (All / Pending / In Progress /
 * Done / Canceled) — from the my-requests / all-requests exports: active
 * tab is solid primary, inactive is the design's ivory surface.
 */
export default function FilterTabs({ tabs, value, onChange, ariaLabel = "Filter" }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`rounded-lg px-3.5 py-2 font-label text-label-md transition-colors duration-state-change ease-state-change ${
              active
                ? "bg-primary text-on-primary"
                : "bg-surface-ivory text-secondary-text hover:text-on-surface"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
