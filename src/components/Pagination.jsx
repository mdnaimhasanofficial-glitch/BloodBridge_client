"use client";

/**
 * Export pagination bar (my-requests + admin all-requests): a
 * "Showing X–Y of N requests" summary on the left and
 * Previous | page numbers | Next on the right.
 * `page` is 1-based; `total`/`limit` come from the API's meta.
 */
export default function Pagination({
  page,
  totalPages = 1,
  total = 0,
  limit = 10,
  label = "requests",
  onPageChange,
}) {
  const from = total > 0 ? (page - 1) * limit + 1 : 0;
  const to = total > 0 ? Math.min(page * limit, total) : 0;
  const numbers = pageWindow(page, totalPages);

  const go = (next) => {
    if (next >= 1 && next <= totalPages && next !== page) onPageChange(next);
  };

  const buttonClass =
    "rounded-lg border border-outline px-3 py-1.5 font-label text-label-md text-secondary-text disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-col justify-between gap-gutter-sm border-t border-outline px-gutter-lg py-gutter-md sm:flex-row sm:items-center">
      <p className="tabular-nums font-body text-body-sm text-secondary-text">
        Showing {from}–{to} of {total} {label}
      </p>

      <div className="inline-flex items-center gap-1">
        <button type="button" onClick={() => go(page - 1)} disabled={page <= 1} className={buttonClass}>
          Previous
        </button>

        {numbers.map((n, index) =>
          n === null ? (
            <span key={`gap-${index}`} className="px-1 font-label text-label-md text-secondary-text">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => go(n)}
              aria-current={n === page ? "page" : undefined}
              className={`rounded-lg px-3 py-1.5 font-label text-label-md tabular-nums ${
                n === page
                  ? "bg-primary text-on-primary"
                  : "border border-outline text-on-surface hover:bg-surface-container"
              }`}
            >
              {n}
            </button>
          )
        )}

        <button type="button" onClick={() => go(page + 1)} disabled={page >= totalPages} className={buttonClass}>
          Next
        </button>
      </div>
    </div>
  );
}

/**
 * Page-number window: every page up to 7, otherwise
 * 1 … current−1 current current+1 … last (null marks the gap).
 */
function pageWindow(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const wanted = [
    ...new Set(
      [1, totalPages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages)
    ),
  ].sort((a, b) => a - b);

  const out = [];
  let prev = 0;
  for (const n of wanted) {
    if (n - prev > 1) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}
