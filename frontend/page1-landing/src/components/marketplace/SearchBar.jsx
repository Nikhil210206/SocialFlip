import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative">
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/65" />
      <input type="search" aria-label="Search listings" maxLength={120} placeholder="Name, handle or niche"
        value={value} onChange={(e) => onChange(e.target.value)}
        className="field !pl-10" />
    </div>
  );
}
