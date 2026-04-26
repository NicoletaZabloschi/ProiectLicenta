// Fetch hook (GET requests)
import { useState, useEffect } from "react";

export const useFetch = (apiFn, deps = []) => {
  const [data, setData] = useState(null);       // Response data
  const [loading, setLoading] = useState(true); // Loading state
  const [error, setError] = useState(null);     // Error state

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await apiFn();
        if (mounted) setData(res);
      } catch (err) {
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => (mounted = false);
  }, deps);

  return { data, loading, error };
};