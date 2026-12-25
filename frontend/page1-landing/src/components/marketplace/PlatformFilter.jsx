import { PLATFORMS } from "../../lib/constants";

export default function PlatformFilter({ platforms, selected, onChange }) {
  if (!platforms.length) return <p className="text-sm text-slate-600">No platforms available.</p>;

  return (
    <div className="space-y-2">
      {PLATFORMS.filter(({ value }) => platforms.includes(value)).map(({ value, label }) => (
        <label key={value} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={selected.includes(value)} onChange={(event) => {
            onChange(event.target.checked ? [...selected, value] : selected.filter((item) => item !== value));
          }} />
          {label}
        </label>
      ))}
    </div>
  );
}
