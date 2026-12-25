import FilterContent from "./FilterContent";

export default function FilterSidebar({ filters, onFilterChange, onReset, hasActiveFilters, platforms }) {
  return (
    <aside aria-label="Filters" className="sticky top-[72px] hidden max-h-[calc(100vh-72px)] w-[272px] shrink-0 -mx-1 overflow-y-auto px-1 pb-8 pt-1 lg:block">
      <div className="flex h-10 items-center justify-between">
        <h2 className="subheading">Filters</h2>
        {hasActiveFilters && <button type="button" onClick={onReset} className="text-link">Clear</button>}
      </div>
      <div className="pt-3">
        <FilterContent platforms={platforms} filters={filters} onFilterChange={onFilterChange} />
      </div>
    </aside>
  );
}
