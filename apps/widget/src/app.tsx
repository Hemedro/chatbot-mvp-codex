import { FloatingWidgetShell } from "./components/floating-widget-shell.js";
import { useEffect, useMemo, useState } from "react";
import { CustomerAuthPanel } from "./components/customer/customer-auth-panel.js";
import { CustomerDashboard } from "./components/customer/customer-dashboard.js";
import { CustomerPortalClient } from "./services/customer-portal-client.js";
import type {
  CustomerConversationDetail,
  CustomerDashboard as CustomerDashboardPayload,
  CustomerSession,
} from "@chat-widget/shared/contracts/customer";

function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured) {
    return configured;
  }

  const { protocol, hostname } = globalThis.location;
  return `${protocol}//${hostname}:3000`;
}

export function App() {
  const apiBaseUrl = resolveApiBaseUrl();
  const previewCustomerKey = import.meta.env.VITE_CUSTOMER_KEY ?? globalThis.location.hostname;
  const client = useMemo(() => new CustomerPortalClient(apiBaseUrl), [apiBaseUrl]);
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [dashboard, setDashboard] = useState<CustomerDashboardPayload | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  function toAuthMessage(error: unknown, modeName: "login" | "signup") {
    const code = error instanceof Error ? error.message : "";

    if (code === "customer_auth_email_exists") {
      return "That email already has an account. Sign in instead.";
    }

    if (code === "customer_auth_invalid_credentials") {
      return "Invalid email or password.";
    }

    if (code === "customer_auth_rate_limited") {
      return "Too many login attempts. Wait a few minutes and try again.";
    }

    if (code === "customer_dashboard_unavailable" || code === "customer_signup_failed") {
      return "The backend is unavailable right now. Check that the API is running.";
    }

    return modeName === "signup"
      ? "Could not create the account right now."
      : "Could not sign in right now.";
  }

  async function refreshDashboard() {
    const nextDashboard = await client.getDashboard();
    setDashboard(nextDashboard);
    return nextDashboard;
  }

  useEffect(() => {
    let isCancelled = false;

    async function bootstrapPortal() {
      const nextSession = await client.getSession();
      if (isCancelled) {
        return;
      }

      setSession(nextSession);
      if (nextSession) {
        const nextDashboard = await client.getDashboard();
        if (!isCancelled) {
          setDashboard(nextDashboard);
        }
      }
    }

    void bootstrapPortal();

    return () => {
      isCancelled = true;
    };
  }, [client]);

  async function handleSignup(input: {
    companyName: string;
    email: string;
    password: string;
  }) {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const nextSession = await client.signup(input);
      setSession(nextSession);
      await refreshDashboard();
    } catch (error) {
      setAuthError(toAuthMessage(error, "signup"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogin(input: { email: string; password: string }) {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      await client.login(input);
      const nextSession = await client.getSession();
      setSession(nextSession);
      await refreshDashboard();
    } catch (error) {
      setAuthError(toAuthMessage(error, "login"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    await client.logout();
    setSession(null);
    setDashboard(null);
  }

  async function handleLoadConversation(sessionId: string): Promise<CustomerConversationDetail> {
    return client.getConversation(sessionId);
  }

  return (
    <main className="app-shell">
      <section className="app-intro">
        <p className="eyebrow">Customer dashboard</p>
        <h1>Launch your embeddable AI chat</h1>
        <p>
          Create a customer account, subscribe to your service, upload RAG content, inspect token usage,
          and copy the embed code that enables the floating AI chat on your website.
        </p>
      </section>
      {session && dashboard ? (
        <CustomerDashboard
          dashboard={dashboard}
          apiBaseUrl={apiBaseUrl}
          hostDomain={globalThis.location.hostname}
          hostPageUrl={globalThis.location.href}
          onRefresh={refreshDashboard}
          onLoadConversation={handleLoadConversation}
          onLogout={handleLogout}
          onSaveKnowledgeDocument={async (input) => {
            await client.upsertKnowledgeDocument({
              sourceType: "document",
              ...input,
            });
          }}
          onDeleteKnowledgeDocument={async (documentId) => {
            await client.deleteKnowledgeDocument(documentId);
          }}
        />
      ) : (
        <>
          <CustomerAuthPanel
            mode={mode}
            isSubmitting={isSubmitting}
            error={authError}
            onModeChange={setMode}
            onLogin={handleLogin}
            onSignup={handleSignup}
          />
          <section className="portal-card">
            <div className="portal-card-header">
              <div>
                <p className="eyebrow">Preview</p>
                <h2>Floating widget preview</h2>
              </div>
            </div>
            <p>
              The widget preview uses the current host as the default customer key until you create your
              account and get a tenant-specific embed snippet.
            </p>
            <FloatingWidgetShell
              apiBaseUrl={apiBaseUrl}
              customerKey={previewCustomerKey}
              hostDomain={globalThis.location.hostname}
              hostPageUrl={globalThis.location.href}
              launcherLabel="Preview widget"
            />
          </section>
        </>
      )}
    </main>
  );
}
