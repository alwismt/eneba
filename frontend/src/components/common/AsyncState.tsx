interface AsyncStateProps {
  type: "loading" | "error" | "empty";
  message?: string;
  onRetry?: () => void;
}

export default function AsyncState({ type, message, onRetry }: AsyncStateProps) {
  const copy = {
    loading: "Loading…",
    error: message ?? "Something went wrong.",
    empty: message ?? "Nothing to show yet.",
  };

  return (
    <div className={`async-state async-state-${type}`} role={type === "error" ? "alert" : "status"}>
      {type === "loading" && <span className="async-spinner" aria-hidden="true" />}
      <p>{copy[type]}</p>
      {type === "error" && onRetry && <button onClick={onRetry}>Try again</button>}
    </div>
  );
}
