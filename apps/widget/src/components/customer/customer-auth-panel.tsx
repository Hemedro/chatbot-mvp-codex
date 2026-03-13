import { useState, type FormEvent } from "react";

interface CustomerAuthPanelProps {
  mode: "login" | "signup";
  isSubmitting: boolean;
  error: string | null;
  onModeChange(mode: "login" | "signup"): void;
  onLogin(input: { email: string; password: string }): Promise<void>;
  onSignup(input: { companyName: string; email: string; password: string }): Promise<void>;
}

export function CustomerAuthPanel({
  mode,
  isSubmitting,
  error,
  onModeChange,
  onLogin,
  onSignup,
}: CustomerAuthPanelProps) {
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "signup") {
      await onSignup({ companyName, email, password });
      return;
    }

    await onLogin({ email, password });
  }

  return (
    <section className="portal-card auth-card">
      <div className="portal-card-header">
        <div>
          <p className="eyebrow">Customer portal</p>
          <h2>{mode === "signup" ? "Create account" : "Sign in"}</h2>
        </div>
        <div className="segment-control" role="tablist" aria-label="Auth mode">
          <button
            type="button"
            className={mode === "signup" ? "is-active" : ""}
            onClick={() => onModeChange("signup")}
          >
            Create account
          </button>
          <button
            type="button"
            className={mode === "login" ? "is-active" : ""}
            onClick={() => onModeChange("login")}
          >
            Sign in
          </button>
        </div>
      </div>
      <form className="portal-form" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <label>
            <span>Company name</span>
            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Acme Support"
              required
            />
          </label>
        ) : null}
        <label>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="founder@acme.com"
            required
          />
        </label>
        <label>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimum 8 characters"
            minLength={8}
            required
          />
        </label>
        {error ? <p className="portal-error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? mode === "signup"
              ? "Creating account..."
              : "Signing in..."
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
        </button>
      </form>
    </section>
  );
}
