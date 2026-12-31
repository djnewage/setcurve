"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import AppHeader from "@/components/AppHeader";
import AuthForm from "@/components/AuthForm";
import { auth } from "@/lib/firebaseClient";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleSignOut = async () => {
    await signOut(auth);
  };

  useEffect(() => {
    // Runs now and again whenever the user signs in or out
    const stopWatching = onAuthStateChanged(auth, (currentUser) => {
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
      <main className="p-6 text-soft">Your crate goes here.</main>
    </>
  );
}
