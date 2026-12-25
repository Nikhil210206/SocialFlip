import { useEffect, useState } from "react";
import { api } from "./apiClient";

export function useApiData(path, revision = 0, delay = 0) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await api.get(path, controller.signal);
        if (!controller.signal.aborted) setResult({ path, revision, data });
      } catch (error) {
        if (!controller.signal.aborted) setResult({ path, revision, error });
      }
    }, delay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, revision, delay]);

  if (!path || result?.path !== path || result?.revision !== revision) {
    return { loading: Boolean(path) };
  }
  return { ...result, loading: false };
}
