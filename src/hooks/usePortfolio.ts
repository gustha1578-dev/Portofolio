import { useCallback, useEffect, useRef, useState } from 'react';
import type { PortfolioItem } from '../types/portfolio';
import { listPortfolio } from '../services/portfolio';

export function usePortfolio(includeDrafts = false) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const works = await listPortfolio(includeDrafts);
      if (currentRequest !== requestId.current) return;
      setItems(works);
    } catch (reason) {
      if (currentRequest !== requestId.current) return;
      setError(reason instanceof Error ? reason.message : 'Karya gagal dimuat.');
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [includeDrafts]);

  useEffect(() => { void refresh(); }, [refresh]);
  return { items, loading, error, refresh };
}
