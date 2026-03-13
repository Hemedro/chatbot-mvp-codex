import { StrictMode, createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ApiClient } from "../services/api-client.js";
import { FloatingWidgetShell } from "../components/floating-widget-shell.js";

export interface WidgetBootstrapConfig {
  widgetId: string;
  apiBaseUrl: string;
  customerKey?: string;
  hostPageUrl: string;
  hostDomain?: string;
  mountElement?: HTMLElement;
}

export function bootstrapWidget(config: WidgetBootstrapConfig) {
  const mountElement =
    config.mountElement ??
    document.body.appendChild(
      Object.assign(document.createElement("div"), {
        id: `chat-widget-${config.widgetId}`,
      }),
    );

  flushSync(() => {
    createRoot(mountElement).render(
      createElement(
        StrictMode,
        null,
        createElement(FloatingWidgetShell, {
          apiBaseUrl: config.apiBaseUrl,
          customerKey: config.customerKey,
          hostDomain: config.hostDomain ?? new URL(config.hostPageUrl).hostname,
          hostPageUrl: config.hostPageUrl,
        }),
      ),
    );
  });

  return {
    config,
    apiClient: new ApiClient({ apiBaseUrl: config.apiBaseUrl }),
  };
}
