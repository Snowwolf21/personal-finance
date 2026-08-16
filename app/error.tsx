'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="card max-w-md w-full p-8 flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-red/10 text-red flex items-center justify-center font-bold text-xl">
          !
        </div>
        <h2 className="text-xl font-bold text-grey-900">Something went wrong</h2>
        <p className="text-s text-grey-500">
          An unexpected error occurred while loading this page. Please try again.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="btn btn-primary mt-2"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
