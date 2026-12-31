"use client";

import { useState } from "react";

// Temporary: proves that browser errors reach Sentry
export default function TestErrors() {
  const [isBroken, setIsBroken] = useState(false);

  if (isBroken) {
    throw new Error("Test error from the browser");
  }

  return (
    <button type="button" onClick={() => setIsBroken(true)} className="m-6">
      Break this page
    </button>
  );
}
