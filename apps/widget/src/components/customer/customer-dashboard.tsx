import { useMemo, useState } from "react";
import type {
  CustomerConversationDetail,
  CustomerDashboard as CustomerDashboardPayload,
  KnowledgeDocument,
} from "@chat-widget/shared/contracts/customer";
import { FloatingWidgetShell } from "../floating-widget-shell.js";

interface CustomerDashboardProps {
  dashboard: CustomerDashboardPayload;
  apiBaseUrl: string;
  hostDomain: string;
  hostPageUrl: string;
  onRefresh(): Promise<unknown>;
  onLoadConversation(sessionId: string): Promise<CustomerConversationDetail>;
  onLogout(): Promise<void>;
  onSaveKnowledgeDocument(input: {
    sourceKey: string;
    title: string;
    content: string;
    tags: string[];
  }): Promise<void>;
  onDeleteKnowledgeDocument(documentId: string): Promise<void>;
}

export function CustomerDashboard({
  dashboard,
  apiBaseUrl,
  hostDomain,
  hostPageUrl,
  onRefresh,
  onLoadConversation,
  onLogout,
  onSaveKnowledgeDocument,
  onDeleteKnowledgeDocument,
}: CustomerDashboardProps) {
  const [selectedConversation, setSelectedConversation] = useState<CustomerConversationDetail | null>(
    null,
  );
  const [knowledgeTitle, setKnowledgeTitle] = useState("");
  const [knowledgeSourceKey, setKnowledgeSourceKey] = useState("");
  const [knowledgeTags, setKnowledgeTags] = useState("");
  const [knowledgeContent, setKnowledgeContent] = useState("");
  const [isSavingDocument, setIsSavingDocument] = useState(false);
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isDeletingDocumentId, setIsDeletingDocumentId] = useState<string | null>(null);

  const embedSnippet = useMemo(() => dashboard.embedSnippet, [dashboard.embedSnippet]);
  const selectedReferences = useMemo(() => {
    if (!selectedConversation) {
      return new Map<string, CustomerConversationDetail["references"][number]["items"]>();
    }

    return new Map(
      selectedConversation.references.map((entry) => [entry.messageId, entry.items]),
    );
  }, [selectedConversation]);

  async function handleSelectConversation(sessionId: string) {
    setIsLoadingConversation(true);
    try {
      const detail = await onLoadConversation(sessionId);
      setSelectedConversation(detail);
    } finally {
      setIsLoadingConversation(false);
    }
  }

  async function handleFileUpload(file: File | null) {
    if (!file) {
      return;
    }

    const content = await file.text();
    setKnowledgeTitle(file.name);
    setKnowledgeSourceKey(file.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    setKnowledgeContent(content);
  }

  async function handleKnowledgeSave() {
    setIsSavingDocument(true);
    setSaveError(null);
    try {
      await onSaveKnowledgeDocument({
        sourceKey: knowledgeSourceKey,
        title: knowledgeTitle,
        content: knowledgeContent,
        tags: knowledgeTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
      setKnowledgeTitle("");
      setKnowledgeSourceKey("");
      setKnowledgeTags("");
      setKnowledgeContent("");
      setEditingDocumentId(null);
      await onRefresh();
    } catch {
      setSaveError("Could not save the RAG document right now.");
    } finally {
      setIsSavingDocument(false);
    }
  }

  function loadDocumentIntoForm(document: KnowledgeDocument) {
    setEditingDocumentId(document.id);
    setKnowledgeTitle(document.title);
    setKnowledgeSourceKey(document.sourceKey);
    setKnowledgeTags(document.tags.join(","));
    setKnowledgeContent(document.content);
  }

  function resetKnowledgeForm() {
    setEditingDocumentId(null);
    setKnowledgeTitle("");
    setKnowledgeSourceKey("");
    setKnowledgeTags("");
    setKnowledgeContent("");
    setSaveError(null);
  }

  async function handleDeleteDocument(documentId: string) {
    setIsDeletingDocumentId(documentId);
    try {
      await onDeleteKnowledgeDocument(documentId);
      if (editingDocumentId === documentId) {
        resetKnowledgeForm();
      }
      await onRefresh();
    } catch {
      setSaveError("Could not delete the document right now.");
    } finally {
      setIsDeletingDocumentId(null);
    }
  }

  return (
    <section className="portal-grid">
      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <p className="eyebrow">Account</p>
            <h2>{dashboard.session.companyName}</h2>
          </div>
          <button type="button" onClick={onLogout}>
            Sign out
          </button>
        </div>
        <div className="stat-grid">
          <article>
            <span>Customer key</span>
            <strong>{dashboard.session.customerKey}</strong>
          </article>
          <article>
            <span>Widget ID</span>
            <strong>{dashboard.session.widgetId}</strong>
          </article>
          <article>
            <span>Email</span>
            <strong>{dashboard.session.email}</strong>
          </article>
        </div>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <p className="eyebrow">Embed code</p>
            <h2>Install on your site</h2>
          </div>
        </div>
        <div className="stat-grid">
          <article>
            <span>Script URL</span>
            <strong>{dashboard.embedConfig.scriptUrl}</strong>
          </article>
          <article>
            <span>API base URL</span>
            <strong>{dashboard.embedConfig.apiBaseUrl}</strong>
          </article>
          <article>
            <span>Environment</span>
            <strong>{dashboard.embedConfig.environment}</strong>
          </article>
        </div>
        <p>
          Allowed domains: {dashboard.embedConfig.allowedDomains.join(", ")}. Replace these with your
          real production domains before handing the snippet to customers.
        </p>
        <pre className="embed-snippet">{embedSnippet}</pre>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <p className="eyebrow">Usage</p>
            <h2>OpenRouter metering</h2>
          </div>
        </div>
        <div className="stat-grid">
          <article>
            <span>Conversations</span>
            <strong>{dashboard.usage.conversationCount}</strong>
          </article>
          <article>
            <span>Messages</span>
            <strong>{dashboard.usage.messageCount}</strong>
          </article>
          <article>
            <span>Prompt tokens</span>
            <strong>{dashboard.usage.promptTokens}</strong>
          </article>
          <article>
            <span>Completion tokens</span>
            <strong>{dashboard.usage.completionTokens}</strong>
          </article>
          <article>
            <span>Estimated cost</span>
            <strong>${dashboard.usage.estimatedCostUsd.toFixed(4)}</strong>
          </article>
        </div>
      </section>

      <section className="portal-card portal-card-wide">
        <div className="portal-card-header">
          <div>
            <p className="eyebrow">RAG knowledge</p>
            <h2>Upload or paste customer documents</h2>
          </div>
        </div>
        <div className="portal-two-column">
          <div className="portal-form">
            <label>
              <span>Upload text file</span>
              <input
                type="file"
                accept=".txt,.md,.json"
                onChange={(event) => {
                  void handleFileUpload(event.target.files?.[0] ?? null);
                }}
              />
            </label>
            <label>
              <span>Title</span>
              <input value={knowledgeTitle} onChange={(event) => setKnowledgeTitle(event.target.value)} />
            </label>
            <label>
              <span>Source key</span>
              <input
                value={knowledgeSourceKey}
                onChange={(event) => setKnowledgeSourceKey(event.target.value)}
              />
            </label>
            <label>
              <span>Tags</span>
              <input
                value={knowledgeTags}
                onChange={(event) => setKnowledgeTags(event.target.value)}
                placeholder="pricing,onboarding,support"
              />
            </label>
            <label>
              <span>Content</span>
              <textarea
                value={knowledgeContent}
                onChange={(event) => setKnowledgeContent(event.target.value)}
              />
            </label>
            {saveError ? <p className="portal-error">{saveError}</p> : null}
            <div className="portal-inline-actions">
              <button type="button" disabled={isSavingDocument} onClick={() => void handleKnowledgeSave()}>
                {isSavingDocument
                  ? "Saving..."
                  : editingDocumentId
                    ? "Update knowledge document"
                    : "Save knowledge document"}
              </button>
              {editingDocumentId ? (
                <button type="button" className="secondary-button" onClick={resetKnowledgeForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </div>
          <div>
            <h3>Current documents</h3>
            <ul className="document-list">
              {dashboard.knowledgeDocuments.map((document) => (
                <li key={document.id}>
                  <strong>{document.title}</strong>
                  <span>{document.sourceKey}</span>
                  <span>{document.tags.join(", ") || "No tags"}</span>
                  <span>Updated {new Date(document.updatedAt).toLocaleString()}</span>
                  <p>{document.content.slice(0, 180)}</p>
                  <div className="portal-inline-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => loadDocumentIntoForm(document)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="secondary-button danger-button"
                      disabled={isDeletingDocumentId === document.id}
                      onClick={() => void handleDeleteDocument(document.id)}
                    >
                      {isDeletingDocumentId === document.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
              {dashboard.knowledgeDocuments.length === 0 ? <li>No documents yet.</li> : null}
            </ul>
          </div>
        </div>
      </section>

      <section className="portal-card portal-card-wide">
        <div className="portal-card-header">
          <div>
            <p className="eyebrow">Chat history</p>
            <h2>Customer conversations</h2>
          </div>
        </div>
        <div className="portal-two-column">
          <div>
            <table>
              <thead>
                <tr>
                  <th>Host</th>
                  <th>Status</th>
                  <th>Last activity</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.conversations.map((conversation) => (
                  <tr key={conversation.id} onClick={() => void handleSelectConversation(conversation.id)}>
                    <td>{conversation.hostDomain}</td>
                    <td>{conversation.status}</td>
                    <td>{new Date(conversation.lastMessageAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>Conversation detail</h3>
            {isLoadingConversation ? <p>Loading conversation...</p> : null}
            {selectedConversation ? (
              <ul className="conversation-detail-list">
                {selectedConversation.messages.map((message) => (
                  <li key={message.id}>
                    <strong>{message.role}</strong>
                    <p>{message.content}</p>
                    {message.role === "assistant" ? (
                      <>
                        <p>
                          Status: {message.status}
                          {message.fallbackReason !== "none"
                            ? ` (${message.fallbackReason})`
                            : ""}
                        </p>
                        {selectedReferences.get(message.id)?.length ? (
                          <div>
                            <p>Knowledge used:</p>
                            <ul className="document-list">
                              {selectedReferences.get(message.id)?.map((reference) => (
                                <li key={reference.id}>
                                  <strong>{reference.sourceKey}</strong>
                                  <span>{reference.sourceType}</span>
                                  <span>Match score {reference.matchScore.toFixed(1)}</span>
                                  <p>{reference.excerpt}</p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <p>No customer knowledge source was attached to this reply.</p>
                        )}
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Select a conversation to inspect chat history.</p>
            )}
            {selectedConversation?.usage.length ? (
              <div>
                <h3>Usage for this conversation</h3>
                <ul className="document-list">
                  {selectedConversation.usage.map((entry) => (
                    <li key={entry.id}>
                      <strong>{entry.modelRoute}</strong>
                      <span>{entry.provider}</span>
                      <span>
                        {entry.promptTokens} prompt / {entry.completionTokens} completion tokens
                      </span>
                      <span>${entry.estimatedCostUsd.toFixed(4)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <FloatingWidgetShell
        apiBaseUrl={apiBaseUrl}
        customerKey={dashboard.session.customerKey}
        hostDomain={hostDomain}
        hostPageUrl={hostPageUrl}
        launcherLabel="Preview widget"
      />
    </section>
  );
}
