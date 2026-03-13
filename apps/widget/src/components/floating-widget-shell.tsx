import { useState } from "react";
import { ChatWidget } from "./chat-widget.js";

interface FloatingWidgetShellProps {
  apiBaseUrl: string;
  customerKey?: string;
  hostDomain: string;
  hostPageUrl: string;
  launcherLabel?: string;
}

export function FloatingWidgetShell({
  apiBaseUrl,
  customerKey,
  hostDomain,
  hostPageUrl,
  launcherLabel = "Open chat",
}: FloatingWidgetShellProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`floating-widget ${isOpen ? "is-open" : ""}`}>
      {isOpen ? (
        <section className="floating-widget-panel" aria-label="Support chat panel">
          <header className="floating-widget-header">
            <div>
              <p className="eyebrow">Support</p>
              <h2>Ask a question</h2>
            </div>
            <button
              type="button"
              className="floating-widget-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>
          <ChatWidget
            apiBaseUrl={apiBaseUrl}
            customerKey={customerKey}
            hostDomain={hostDomain}
            hostPageUrl={hostPageUrl}
          />
        </section>
      ) : null}
      <button
        type="button"
        className="floating-widget-launcher"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        <span className="floating-widget-icon">?</span>
        <span>{launcherLabel}</span>
      </button>
    </div>
  );
}
