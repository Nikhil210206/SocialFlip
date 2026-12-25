import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import FilterSidebar from "../components/marketplace/FilterSidebar";
import MobileFilterDrawer from "../components/marketplace/MobileFilterDrawer";
import MarketplaceCard from "../components/marketplace/MarketplaceCard";
import Pagination from "../components/Pagination";
import { useApiData } from "../lib/useApiData";

const defaultFilters = {
  search: "",
  platforms: [],
  priceRange: [0, 100000],
  minFollowers: "",
  niche: "",
  monetizedOnly: false,
};

function createQuery(filters, page) {
  const params = new URLSearchParams({ page });
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.platforms.length) params.set("platforms", filters.platforms.join(","));
  if (filters.priceRange[0] > 0) params.set("minPrice", filters.priceRange[0]);
  if (filters.priceRange[1] < 100000) params.set("maxPrice", filters.priceRange[1]);
  if (/^\d{1,15}$/.test(filters.minFollowers)) params.set("minFollowers", filters.minFollowers);
  if (filters.niche) params.set("niche", filters.niche);
  if (filters.monetizedOnly) params.set("monetized", "true");
  return "/api/listings?" + params;
}

function MarketplaceResults({ search }) {
  const [filters, setFilters] = useState({ ...defaultFilters, search });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const config = useApiData("/api/config");
  const { data, loading, error } = useApiData(createQuery(filters, page), revision, 250);

  function updateFilters(nextFilters) {
    setFilters(nextFilters);
    setPage(1);
  }
  const filterProps = {
    filters,
    onFilterChange: updateFilters,
    onReset: () => updateFilters(defaultFilters),
    platforms: config.data?.listingPlatforms || [],
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-semibold text-slate-900">Marketplace</h1>
          <button className="rounded-lg border bg-white px-4 py-2 lg:hidden" onClick={() => setDrawerOpen(true)}>
            Filters
          </button>
        </div>
        <div className="flex items-start gap-6">
          <FilterSidebar {...filterProps} />
          <section aria-label="Listings" aria-busy={loading} className="min-w-0 flex-1">
            {loading && <p role="status" className="py-8 text-slate-600">Loading listings…</p>}
            {error && (
              <div role="alert" className="py-8 text-red-700">
                <p>{error.message}</p>
                <button className="mt-2 underline" onClick={() => setRevision(revision + 1)}>Try again</button>
              </div>
            )}
            {data && (
              <>
                {data.listings.length === 0 && <p className="py-8 text-slate-600">No listings match your filters.</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.listings.map((listing, index) => <MarketplaceCard key={listing.id} listing={listing} index={index} />)}
                </div>
                <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
              </>
            )}
          </section>
        </div>
      </div>
      <MobileFilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} {...filterProps} />
    </div>
  );
}

export default function MarketplacePage() {
  const [params] = useSearchParams();
  const search = (params.get("q") || "").slice(0, 120);
  return <MarketplaceResults key={search} search={search} />;
}
