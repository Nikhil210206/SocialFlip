import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FilterSidebar from "../components/marketplace/FilterSidebar";
import MobileFilterDrawer from "../components/marketplace/MobileFilterDrawer";
import MarketplaceCard, { MarketplaceCardSkeleton } from "../components/marketplace/MarketplaceCard";
import Pagination from "../components/Pagination";
import { useApiData } from "../lib/useApiData";
import { PLATFORMS } from "../lib/constants";

const gridClass = "grid grid-cols-1 gap-5 md:grid-cols-2";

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

function isFiltered(filters) {
  return createQuery(filters, 1) !== createQuery(defaultFilters, 1);
}

function MarketplaceResults({ search, platform }) {
  const [filters, setFilters] = useState({ ...defaultFilters, search, platforms: platform ? [platform] : [] });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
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
    hasActiveFilters: isFiltered(filters),
  };

  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <div className="flex items-end justify-between gap-4 pb-8 sm:pb-10">
        <h1 className="heading">Accounts for sale</h1>
        <button type="button" className="outline-button shrink-0 lg:hidden" onClick={() => setDrawerOpen(true)}>
          Filters
        </button>
      </div>
      <div className="flex items-start gap-10">
        <FilterSidebar {...filterProps} />
        <section aria-label="Listings" aria-busy={loading} className="min-w-0 flex-1">
          {loading && (
            <>
              <p role="status" className="sr-only">Loading listings…</p>
              <div className={gridClass}>{[0, 1, 2, 3].map((key) => <MarketplaceCardSkeleton key={key} />)}</div>
            </>
          )}
          {error && (
            <div role="alert" className="ruled py-6 text-lg">
              {error.message}{" "}
              <button type="button" className="text-link" onClick={() => setRevision(revision + 1)}>Try again</button>
            </div>
          )}
          {data && (
            <>
              {data.listings.length === 0 && (
                <p className="ruled py-6 text-lg">
                  {filterProps.hasActiveFilters
                    ? <>Nothing matches those filters. <button type="button" className="text-link" onClick={filterProps.onReset}>Clear filters</button></>
                    : <>Nothing for sale yet. <Link to="/sell" className="text-link">List the first one</Link></>}
                </p>
              )}
              <div className={gridClass}>
                {data.listings.map((listing) => <MarketplaceCard key={listing.id} listing={listing} />)}
              </div>
              <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
            </>
          )}
        </section>
      </div>
      <MobileFilterDrawer open={drawerOpen} onClose={closeDrawer} {...filterProps} />
    </div>
  );
}

export default function MarketplacePage() {
  const [params] = useSearchParams();
  const search = (params.get("q") || "").slice(0, 120);
  const platform = PLATFORMS.find(({ value }) => value === params.get("platform"))?.value;
  return <MarketplaceResults key={search + "|" + platform} search={search} platform={platform} />;
}
