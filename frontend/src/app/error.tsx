"use client";

import { useEffect } from "react";

interface ErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 px-6 py-12">
      <div className="max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-10 shadow-xl shadow-black/20">
        <h1 className="text-3xl font-semibold mb-4">Something went wrong</h1>
        <p className="text-slate-300 mb-6">
          There was an unexpected error while loading this page. Please try again.
        </p>
        <button
          onClick={() => reset()}
          className="rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400"
        >
          Try Again
        </button>

        <p className="mt-6 text-xs text-slate-500">
          {error?.message || "Unexpected error occurred"}
        </p>

      </div>
    </div>
  );
}
