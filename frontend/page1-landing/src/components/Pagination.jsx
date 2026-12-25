export default function Pagination({ page, hasMore, onChange }) {
  if (page === 1 && !hasMore) return null;
  return (
    <nav aria-label="Listings pages" className="mt-6 flex items-center justify-center gap-4 text-sm">
      <button type="button" className="rounded border px-3 py-2 disabled:opacity-50"
        disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>Page {page}</span>
      <button type="button" className="rounded border px-3 py-2 disabled:opacity-50"
        disabled={!hasMore} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
