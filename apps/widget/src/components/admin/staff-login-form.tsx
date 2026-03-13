import { useState, type FormEvent } from "react";

interface StaffLoginFormProps {
  isSubmitting: boolean;
  error: string | null;
  onSubmit(input: { email: string; password: string }): Promise<void>;
}

export function StaffLoginForm({ isSubmitting, error, onSubmit }: StaffLoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      email,
      password,
    });
  }

  return (
    <form className="staff-login-form" onSubmit={handleSubmit}>
      <label>
        <span>Email</span>
        <input
          autoComplete="email"
          placeholder="staff@example.com"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label>
        <span>Password</span>
        <input
          autoComplete="current-password"
          placeholder="Enter your password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>
      {error ? <p className="staff-login-error">{error}</p> : null}
      <p className="staff-login-help">
        Use a staff account created in PostgreSQL to access transcript review.
      </p>
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
