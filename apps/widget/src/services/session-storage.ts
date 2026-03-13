function buildSessionStorageKey(scope: string) {
  return `chat-widget:session-key:${scope}`;
}

export function loadBrowserSessionKey(scope: string) {
  return globalThis.localStorage?.getItem(buildSessionStorageKey(scope)) ?? null;
}

export function saveBrowserSessionKey(scope: string, sessionKey: string) {
  globalThis.localStorage?.setItem(buildSessionStorageKey(scope), sessionKey);
}
