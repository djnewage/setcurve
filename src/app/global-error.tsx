"use client";

import { useEffect } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { reportError } from "@/lib/reportError";
import "./globals.css";

interface GlobalErrorProps {
  error: Error;
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    reportError("show the app", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <ErrorMessage onRetry={reset} />
      </body>
    </html>
  );
}
