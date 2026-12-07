import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../api/errors";

export interface ApiResource<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  retry: () => void;
}

export function useApiResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
  dependencies: readonly unknown[],
): ApiResource<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    loadRef.current(controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setLoading(false);
        }
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(reason));
          setLoading(false);
        }
      },
    );

    return () => controller.abort();
    // Dependencies are supplied by each domain hook, like React's built-in effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, attempt]);

  return { data, error, loading, retry };
}
