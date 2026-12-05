import { useCallback, useState } from "react";
import { getErrorMessage } from "../api/errors";

export function useApiAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: TArgs) => {
      setLoading(true);
      setError(null);
      try {
        return await action(...args);
      } catch (reason) {
        setError(getErrorMessage(reason));
        throw reason;
      } finally {
        setLoading(false);
      }
    },
    [action],
  );

  return { execute, loading, error, resetError: () => setError(null) };
}
