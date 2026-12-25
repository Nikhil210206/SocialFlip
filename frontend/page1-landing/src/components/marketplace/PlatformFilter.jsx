import { PLATFORMS } from "../../lib/constants";
import PlatformIcon from "./PlatformIcon";

export default function PlatformFilter({ platforms, selected, onChange }) {
  if (!platforms.length) return <p className="text-sm text-ink/65">No platforms available.</p>;

  return (
    <div className="space-y-1">
      {PLATFORMS.filter(({ value }) => platforms.includes(value)).map(({ value, label }) => (
        <label key={value} className="flex cursor-pointer items-center gap-3 py-1">
          <input type="checkbox" className="h-4 w-4 accent-accent" checked={selected.includes(value)} onChange={(event) => {
            onChange(event.target.checked ? [...selected, value] : selected.filter((item) => item !== value));
          }} />
          <PlatformIcon platform={value} size={22} />
          {label}
        </label>
      ))}
    </div>
  );
}
