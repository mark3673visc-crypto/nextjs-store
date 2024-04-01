"use client";

import { useEffect } from "react";

export default function ErrorView({
  error,
  reset,
  title = "Something went wrong",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-gray-500">
        {error.digest ? `Error reference: ${error.digest}` : "An unexpected error occurred."}
      </p>
      <button onClick={reset} className="btn mt-6">
        Try again
      </button>
    </div>
  );
}
