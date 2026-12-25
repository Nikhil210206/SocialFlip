import { useEffect, useRef } from "react";

// The one handwritten word in a heading. It writes itself the first time it is seen.
export default function Script({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const word = ref.current;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      word.classList.add("written");
      watcher.disconnect();
    });
    watcher.observe(word);
    return () => watcher.disconnect();
  }, []);
  return <span ref={ref} className="script">{children}</span>;
}
