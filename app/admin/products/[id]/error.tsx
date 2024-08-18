"use client";

import ErrorView from "@/components/ErrorView";

export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView {...props} title="Could not load this product" />;
}
