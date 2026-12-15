"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export default function Login() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <div className="login-page">
      <form action={action} className="login-card">
        <div className="logo">GTI</div>
        <h1>Sign in</h1>
        <label>
          Username
          <input name="username" autoComplete="username" required autoFocus />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn purple" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
