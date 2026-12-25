export default function Pagination({ page, hasMore, onChange }) {
  if (page === 1 && !hasMore) return null;
  const go = (next) => { onChange(next); window.scrollTo(0, 0); };
  return (
    <nav aria-label="Listings pages" className="mt-6 flex items-center justify-center gap-4">
      <button type="button" className="outline-button"
        disabled={page === 1} onClick={() => go(page - 1)}>
        Previous
      </button>
      <span>Page {page}</span>
      <button type="button" className="outline-button"
        disabled={!hasMore} onClick={() => go(page + 1)}>
        Next
      </button>
    </nav>
  );
}
