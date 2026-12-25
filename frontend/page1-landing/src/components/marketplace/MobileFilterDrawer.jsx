import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import FilterContent from "./FilterContent";

export default function MobileFilterDrawer({
  open,
  onClose,
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  platforms,
}) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-ink/50 z-[110] lg:hidden"
            onClick={onClose}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            role="dialog" aria-modal="true" aria-label="Filters"
            className="fixed left-0 top-0 bottom-0 z-[120] flex w-[340px] max-w-[88vw] flex-col bg-paper lg:hidden"
          >
            <div className="flex h-[72px] shrink-0 items-center justify-between px-5">
              <h2 className="subheading">Filters</h2>
              <div className="flex items-center gap-4">
                {hasActiveFilters && <button type="button" onClick={onReset} className="text-link">Clear</button>}
                <button type="button" onClick={onClose} aria-label="Close filters" className="-mr-2 p-2"><X size={22} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pt-5">
              <FilterContent platforms={platforms} filters={filters} onFilterChange={onFilterChange} />
            </div>

            <div className="ruled shrink-0 px-5 py-4">
              <button type="button" onClick={onClose} className="cut-button h-12 w-full">Show listings</button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
