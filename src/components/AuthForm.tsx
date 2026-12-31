"use client";

import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { getAuthMessage, isExpectedAuthError } from "@/lib/authMessages";
import { auth } from "@/lib/firebaseClient";
import { reportError } from "@/lib/reportError";
import ResetPassword from "./ResetPassword";
import ThemeToggle from "./ThemeToggle";

export default function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isNewAccount, setIsNewAccount] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLabel = isNewAccount ? "Create account" : "Sign in";
  const switchLabel = isNewAccount
    ? "Already have an account? Sign in"
    : "New here? Create an account";

  const handleSwitch = () => {
    setIsNewAccount(!isNewAccount);
    setErrorMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (isNewAccount) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      if (!isExpectedAuthError(error)) {
        reportError("sign in", error);
      }

      setErrorMessage(getAuthMessage(error));
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <header>
        <h1 className="text-3xl font-semibold">
          Set<span className="text-accent">curve</span>
        </h1>
        <p className="mt-2 text-lg font-medium">Plan your next DJ set.</p>
        <p className="mt-1 text-soft">
          Shape the energy of the night, and get the next track with a reason
          for each pick. Built by a working DJ.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-soft">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded border border-line bg-surface px-3 py-2 text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-soft">
          Password
          <input
            type="password"
            autoComplete={isNewAccount ? "new-password" : "current-password"}
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded border border-line bg-surface px-3 py-2 text-ink"
          />
        </label>
        <p role="alert" className="min-h-5 text-sm text-clash">
          {errorMessage}
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {isSubmitting ? "One moment…" : submitLabel}
        </button>
      </form>

      {!isNewAccount && <ResetPassword email={email} />}

      <button
        type="button"
        onClick={handleSwitch}
        className="text-sm text-accent hover:underline"
      >
        {switchLabel}
      </button>
      <div className="text-center">
        <ThemeToggle />
      </div>
    </main>
  );
}
