import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";
import { getAuthMessage, isExpectedAuthError } from "@/lib/authMessages";
import { auth } from "@/lib/firebaseClient";
import { reportError } from "@/lib/reportError";

interface ResetPasswordProps {
  email: string;
}

// Says the same thing with or without an account, so strangers can't find out who has one
const SENT_MESSAGE =
  "If that email has an account, a reset link is on its way. Check your spam folder too.";

export default function ResetPassword({ email }: ResetPasswordProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleReset = async () => {
    if (!email) {
      setMessage("Enter your email above first.");
      return;
    }

    setMessage("");
    setIsSending(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(SENT_MESSAGE);
    } catch (error) {
      const hasNoAccount =
        error instanceof FirebaseError && error.code === "auth/user-not-found";

      if (!hasNoAccount && !isExpectedAuthError(error)) {
        reportError("reset password", error);
      }

      setMessage(hasNoAccount ? SENT_MESSAGE : getAuthMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-2 text-center text-sm">
      <button
        type="button"
        onClick={handleReset}
        disabled={isSending}
        className="text-accent hover:underline disabled:opacity-60"
      >
        {isSending ? "One moment…" : "Forgot your password?"}
      </button>
      <p role="status" className="text-soft">
        {message}
      </p>
    </div>
  );
}
