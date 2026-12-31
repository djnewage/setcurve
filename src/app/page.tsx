"use client";

import { useEffect, useState } from "react";
import * as Sentry from "@sentry/nextjs";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import AppHeader from "@/components/AppHeader";
import AuthForm from "@/components/AuthForm";
import Planner from "@/components/Planner";
import { auth } from "@/lib/firebaseClient";
import { reportError } from "@/lib/reportError";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      reportError("sign out", error);
    }
  };

  useEffect(() => {
    // Runs now and again whenever the user signs in or out
    const stopWatching = onAuthStateChanged(auth, (currentUser) => {
      Sentry.setUser(currentUser ? { id: currentUser.uid } : null);
      setUser(currentUser);
      setIsLoading(false);
    });

    return stopWatching;
  }, []);

  if (isLoading) {
    return <p className="p-6 text-faint">Loading…</p>;
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <>
      <AppHeader email={user.email ?? ""} onSignOut={handleSignOut} />
      <Planner key={user.uid} userId={user.uid} />
    </>
  );
}
