interface LoadingSpinnerProps {
  message?: string;
  minHeight?: string;
}

export default function LoadingSpinner({
  message = 'Loading…',
  minHeight = '50vh',
}: LoadingSpinnerProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 w-full p-12"
      style={{ minHeight }}
      role="status"
      aria-live="polite"
    >
      <div className="relative w-12 h-12">
        <svg
          className="animate-spin w-full h-full"
          viewBox="0 0 50 50"
          aria-hidden="true"
        >
          <circle
            className="stroke-grey-100"
            cx="25"
            cy="25"
            r="20"
            fill="none"
            strokeWidth="4"
          />
          <circle
            className="stroke-green stroke-linecap-round"
            cx="25"
            cy="25"
            r="20"
            fill="none"
            strokeWidth="4"
          />
        </svg>
      </div>
      {message && (
        <p className="text-sm font-medium text-grey-500">{message}</p>
      )}
    </div>
  );
}
