import { useState } from "react";
import { ChevronDown } from "lucide-react";
import SearchBar from "./SearchBar";
import PlatformFilter from "./PlatformFilter";
import PriceSlider from "./PriceSlider";
import { NICHE_CATEGORIES } from "../../lib/constants";

function CollapsibleSection({ title, children }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="ruled">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left font-medium">
        {title}
        <ChevronDown size={16} aria-hidden="true"
          className={"text-ink/65 transition-transform duration-300 ease-ui motion-reduce:transition-none" + (open ? " rotate-180" : "")} />
      </button>
      {open && <div className="pb-5">{children}</div>}
    </div>
  );
}

export default function FilterContent({ filters, onFilterChange, platforms }) {
  const update = (partial) => {
    onFilterChange({ ...filters, ...partial });
  };

  return (
    <div>
      <div className="pb-5">
        <SearchBar value={filters.search} onChange={(search) => update({ search })} />
      </div>

      <CollapsibleSection title="Platform">
        <PlatformFilter platforms={platforms} selected={filters.platforms}
          onChange={(platforms) => update({ platforms })} />
      </CollapsibleSection>

      <CollapsibleSection title="Price">
        <PriceSlider value={filters.priceRange} onChange={(priceRange) => update({ priceRange })} />
      </CollapsibleSection>

      <CollapsibleSection title="Minimum followers">
        <input aria-label="Minimum followers" type="text" inputMode="numeric" maxLength={15}
          value={filters.minFollowers} placeholder="For example 10000" className="field"
          onChange={(e) => update({ minFollowers: e.target.value.replace(/[^0-9]/g, "") })} />
      </CollapsibleSection>

      <CollapsibleSection title="Niche">
        <span className="select"><select aria-label="Niche" value={filters.niche} onChange={(e) => update({ niche: e.target.value })} className="field">
          <option value="">All niches</option>
          {NICHE_CATEGORIES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select></span>
      </CollapsibleSection>

      <div className="ruled py-4">
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" checked={filters.monetizedOnly} className="h-4 w-4 accent-accent"
            onChange={(e) => update({ monetizedOnly: e.target.checked })} />
          Monetized accounts only
        </label>
      </div>
    </div>
  );
}
