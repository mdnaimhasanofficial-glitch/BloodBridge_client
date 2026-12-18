import MaterialIcon from "@/components/MaterialIcon";

/**
 * Error state for failed API calls. Shows the server's safe-to-display
 * message (docs/ERROR_HANDLING.md) and offers a retry.
 * Used everywhere real data is fetched — never mock data as a fallback.
 */
export default function ErrorState({ message, onRetry, title = "Something went wrong" }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-danger-container">
        <MaterialIcon name="error" className="text-3xl text-danger" />
      </span>
      <h3 className="mb-1 text-title-lg font-semibold text-foreground">{title}</h3>
      <p className="mb-6 max-w-sm text-body-sm text-secondary-text">
        {message || "Please try again in a moment."}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline">
          <MaterialIcon name="refresh" className="text-lg" />
          Try Again
        </button>
      )}
    </div>
  );
}
