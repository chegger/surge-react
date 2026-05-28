import { useCallback, useEffect, useRef, useState } from "react";

import { useSurgeContext } from "./context.js";
import type { AnswerSource } from "./types.js";

export interface UseSurgeAnswerOptions {
  /** Project ID. Overrides the provider-level default. */
  projectId?: string;
  /** Debounce delay in ms before issuing the request (default: 400). */
  debounceMs?: number;
  /** Minimum question length before a request fires (default: 10). */
  minQueryLength?: number;
}

export interface UseSurgeAnswerResult {
  /** Current question string. */
  question: string;
  /** Update the question — triggers a debounced answer request. */
  setQuestion: (question: string) => void;
  /** AI-generated answer text, or null if not yet answered. */
  answer: string | null;
  /** Source documents cited in the answer. */
  sources: AnswerSource[];
  /** True while a request is in-flight. */
  loading: boolean;
  /** Error from the last failed request, or null. */
  error: Error | null;
  /** Immediately fire an answer request for the given question. */
  ask: (question: string) => void;
  /** Clear answer and reset state without changing the question. */
  reset: () => void;
}

export function useSurgeAnswer({
  projectId: optProjectId,
  debounceMs = 400,
  minQueryLength = 10,
}: UseSurgeAnswerOptions = {}): UseSurgeAnswerResult {
  const { client, projectId: ctxProjectId } = useSurgeContext();
  const projectId = optProjectId ?? ctxProjectId;

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<AnswerSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const reset = useCallback(() => {
    setAnswer(null);
    setSources([]);
    setError(null);
    setLoading(false);
  }, []);

  const runAnswer = useCallback(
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
        const res = await client.answer({ question: q, projectId }, controller.signal);
        setAnswer(res.answer);
        setSources(res.sources);
      } catch (err) {
        if (controller.signal.aborted) return;
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        setAnswer(null);
        setSources([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },
    [client, projectId, minQueryLength, reset],
  );

  // Reactive: fire on question change (debounced)
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runAnswer(question), debounceMs);
    return () => clearTimeout(debounceRef.current);
  }, [question, runAnswer, debounceMs]);

  // Imperative trigger — bypasses debounce
  const ask = useCallback(
    (q: string) => {
      clearTimeout(debounceRef.current);
      setQuestion(q);
      void runAnswer(q);
    },
    [runAnswer],
  );

  // Abort on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  return { question, setQuestion, answer, sources, loading, error, ask, reset };
}
