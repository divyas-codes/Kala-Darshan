import { useEffect, useState } from 'react';

/**
 * Brief loading state hook so data-driven sections display accessible skeleton placeholders.
 */
export function useSimulatedLoad(dependencyKey?: string | number, delayMs = 180): boolean {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), delayMs);
    return () => window.clearTimeout(timer);
  }, [dependencyKey, delayMs]);

  return loading;
}
