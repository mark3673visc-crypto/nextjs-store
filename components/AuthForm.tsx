"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { signInAction, signUpAction } from "@/app/actions/auth";
import FieldError from "@/components/FieldError";
import SubmitButton from "@/components/SubmitButton";
import type { FormState } from "@/lib/validation";

export default function AuthForm({ mode, callbackUrl }: { mode: "signin" | "signup"; callbackUrl: string }) {
  const action = mode === "signin" ? signInAction : signUpAction;
  const [state, formAction] = useFormState<FormState, FormData>(action, {});
  const fe = state.fieldErrors ?? {};
  const query = callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {mode === "signup" && (
        <div>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input id="name" name="name" className="input" autoComplete="name" required />
          <FieldError errors={fe.name} />
        </div>
      )}
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
        <FieldError errors={fe.email} />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="input"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          required
        />
        <FieldError errors={fe.password} />
      </div>
      {state.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton pendingText={mode === "signin" ? "Signing in…" : "Creating account…"}>
        {mode === "signin" ? "Sign in" : "Create account"}
      </SubmitButton>
      <p className="text-center text-sm text-gray-500">
        {mode === "signin" ? (
          <>
            No account?{" "}
            <Link href={`/signup${query}`} className="font-medium text-gray-900 underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={`/signin${query}`} className="font-medium text-gray-900 underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
