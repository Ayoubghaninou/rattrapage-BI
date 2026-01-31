import { useState, useEffect, useRef } from 'react';

const cache = new Map();

export function useData(endpoint) {
  const [data, setData] = useState(() => cache.get(endpoint) || null);
  const [loading, setLoading] = useState(!cache.has(endpoint));

  useEffect(() => {
    if (cache.has(endpoint)) {
      setData(cache.get(endpoint));
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/${endpoint}`)
      .then(r => r.json())
      .then(d => {
        if (!cancelled) {
          cache.set(endpoint, d);
          setData(d);
          setLoading(false);
        }
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [endpoint]);

  return { data, loading };
}

export function useFilteredData(endpoint, countries) {
  const { data: allData, loading } = useData(endpoint);
  const [filtered, setFiltered] = useState(null);

  useEffect(() => {
    if (!allData) return;
    if (!countries || countries.length === 0) {
      setFiltered(allData);
    } else {
      setFiltered(allData.filter(d => countries.includes(d.Country)));
    }
  }, [allData, countries]);

  return { data: filtered, loading };
}
