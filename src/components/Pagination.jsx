"use client";

import MaterialIcon from "@/components/MaterialIcon";

/**
 * Design pagination: "Previous | n | Next" (icon buttons + page number).
 * `page` is 1-based, `totalPages` from the API meta.
 */
export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const go = (next) => {
    if (next >= 1 && next <= totalPages && next !== page) onPageChange(next);
  };

  return (
    <div className="flex items-center justify-center gap-3 py-4">
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        className="btn-outline h-9 px-4 disabled:opacity-40"
      >
        <MaterialIcon name="chevron_left" className="text-lg" />
        Previous
      </button>

      <span className="min-w-16 text-center text-label-lg text-secondary-text">
        {page}
      </span>

      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        className="btn-outline h-9 px-4 disabled:opacity-40"
      >
        Next
        <MaterialIcon name="chevron_right" className="text-lg" />
      </button>
    </div>
  );
}
