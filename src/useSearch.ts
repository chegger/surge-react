import { useCallback, useEffect, useRef, useState } from "react";

import { useSurgeContext } from "./context.js";
import type { SearchResultItem } from "./types.js";

export interface UseSurgeSearchOptions {
  /** Project ID. Overrides the provider-level default. */
  projectId?: string;
  /** Max number of results to return (default: 8). */
  limit?: number;
  /** Debounce delay in ms before issuing the request (default: 250). */
  debounceMs?: number;
  /** Minimum query length before a request fires (default: 2). */
  minQueryLength?: number;
}

export interface UseSurgeSearchResult {
  /** Current query string. */
  query: string;
  /** Update the query — triggers a debounced search. */
  setQuery: (query: string) => void;
  /** Search results from the last successful request. */
  results: SearchResultItem[];
  /** True while a request is in-flight. */
  loading: boolean;
  /** Error from the last failed request, or null. */
  error: Error | null;
  /** Clear results and reset state without changing the query. */
  reset: () => void;
}

export function useSurgeSearch({
  projectId: optProjectId,
  limit = 8,
  debounceMs = 250,
  minQueryLength = 2,
}: UseSurgeSearchOptions = {}): UseSurgeSearchResult {
  const { client, projectId: ctxProjectId } = useSurgeContext();
  const projectId = optProjectId ?? ctxProjectId;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const reset = useCallback(() => {
    setResults([]);
    setError(null);
    setLoading(false);
  }, []);

  const runSearch = useCallback(
    async (q: string) => {
      if (q.trim().length < minQueryLength) {
        reset();
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const res = await client.search({ query: q, projectId, limit }, controller.signal);
        setResults(res.items);
      } catch (err) {
        if (controller.signal.aborted) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [client, projectId, limit, minQueryLength, reset],
  );

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(query), debounceMs);
    return () => clearTimeout(debounceRef.current);
  }, [query, runSearch, debounceMs]);

  // Abort on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  return { query, setQuery, results, loading, error, reset };
}
