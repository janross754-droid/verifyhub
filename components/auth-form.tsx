"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

type Props = { mode: "login" | "register" };

export default function AuthForm({ mode }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "register") {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          callbackURL: "/dashboard"
        });
        if (result.error) throw new Error(result.error.message || "Could not create your account.");
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: "/dashboard"
        });
        if (result.error) throw new Error(result.error.message || "Email or password is incorrect.");
      }
      window.location.assign("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark">V</span> Verify<span>Hub</span></Link>
        <div className="eyebrow">{mode === "register" ? "GET STARTED" : "WELCOME BACK"}</div>
        <h1>{mode === "register" ? "Create your account." : "Log in to VerifyHub."}</h1>
        <p className="auth-intro">{mode === "register" ? "Create a secure account to manage your verification activity." : "Access your account and continue where you left off."}</p>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={80} /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} /></label>
          <label>Password<input type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success">{message}</p>}
          <button className="button auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"} <span>↗</span></button>
        </form>
        <p className="auth-switch">{mode === "register" ? "Already have an account?" : "New to VerifyHub?"} <Link href={mode === "register" ? "/login" : "/register"}>{mode === "register" ? "Log in" : "Create an account"}</Link></p>
        <p className="auth-legal">By continuing, you agree to use VerifyHub only for lawful, authorised verification. <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link></p>
      </section>
    </main>
  );
}
