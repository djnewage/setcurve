"use client";

import { useEffect } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { reportError } from "@/lib/reportError";

interface PageErrorProps {
  error: Error;
  reset: () => void;
}

export default function PageError({ error, reset }: PageErrorProps) {
  useEffect(() => {
    reportError("show the page", error);
  }, [error]);

  return <ErrorMessage onRetry={reset} />;
}
