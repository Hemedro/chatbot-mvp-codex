import { useEffect, useState } from "react";
import { TranscriptDetail } from "./transcript-detail.js";
import { TranscriptList } from "./transcript-list.js";
import { StaffLoginForm } from "./staff-login-form.js";
import { useStaffSession } from "../../hooks/use-staff-session.js";

interface TranscriptSummary {
  id: string;
  hostDomain: string;
  lastMessageAt: string;
  status: string;
}

interface TranscriptDetailPayload {
  messages: Array<{
    id: string;
    role: string;
    content: string;
    fallbackReason: string;
  }>;
  usage: Array<{
    provider: string;
    modelRoute: string;
    budgetOutcome: string;
  }>;
}

interface AdminReviewPanelProps {
  apiBaseUrl: string;
}

export function AdminReviewPanel({ apiBaseUrl }: AdminReviewPanelProps) {
  const { session, signIn, signOut } = useStaffSession(apiBaseUrl);
  const [items, setItems] = useState<TranscriptSummary[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [detail, setDetail] = useState<TranscriptDetailPayload | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      setItems([]);
      setDetail(null);
      setSelectedConversationId(null);
      setListError(null);
      setDetailError(null);
      return;
    }

    let isCancelled = false;

    async function loadConversations() {
      setIsLoadingList(true);
      setListError(null);
      try {
        const response = await fetch(`${apiBaseUrl}/api/admin/conversations`, {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("transcript_list_unavailable");
        }

        const payload = (await response.json()) as { items: TranscriptSummary[] };
        if (!isCancelled) {
          setItems(payload.items);
        }
      } catch {
        if (!isCancelled) {
          setListError("Transcript list is unavailable right now.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingList(false);
        }
      }
    }

    void loadConversations();

    return () => {
      isCancelled = true;
    };
  }, [apiBaseUrl, session]);

  useEffect(() => {
    if (!session || !selectedConversationId) {
      setDetail(null);
      setDetailError(null);
      return;
    }

    let isCancelled = false;

    async function loadDetail() {
      setIsLoadingDetail(true);
      setDetailError(null);
      try {
        const response = await fetch(
          `${apiBaseUrl}/api/admin/conversations/${selectedConversationId}`,
          {
            credentials: "include",
          },
        );
        if (!response.ok) {
          throw new Error("transcript_detail_unavailable");
        }

        const payload = (await response.json()) as TranscriptDetailPayload;
        if (!isCancelled) {
          setDetail(payload);
        }
      } catch {
        if (!isCancelled) {
          setDetailError("Transcript detail could not be loaded.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingDetail(false);
        }
      }
    }

    void loadDetail();

    return () => {
      isCancelled = true;
    };
  }, [apiBaseUrl, selectedConversationId, session]);

  async function handleSignIn(input: { email: string; password: string }) {
    setIsSigningIn(true);
    setLoginError(null);
    try {
      await signIn(input);
    } catch {
      setLoginError("Invalid email or password.");
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOut();
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-header">
        <div>
          <p className="eyebrow">Staff transcript review</p>
          <h2>Admin test surface</h2>
        </div>
        {session ? (
          <button type="button" onClick={handleSignOut}>
            Sign out
          </button>
        ) : null}
      </div>

      {!session ? (
        <StaffLoginForm
          error={loginError}
          isSubmitting={isSigningIn}
          onSubmit={handleSignIn}
        />
      ) : (
        <div className="admin-review-grid">
          <section>
            <p className="admin-session-copy">
              Signed in as <strong>{session.email}</strong>
            </p>
            {isLoadingList ? <p>Loading transcripts...</p> : null}
            {listError ? <p className="staff-login-error">{listError}</p> : null}
            <TranscriptList
              items={items}
              onSelect={(conversationId) => {
                setSelectedConversationId(conversationId);
              }}
            />
          </section>
          <section>
            {isLoadingDetail ? <p>Loading transcript detail...</p> : null}
            {detailError ? <p className="staff-login-error">{detailError}</p> : null}
            {detail ? (
              <TranscriptDetail messages={detail.messages} usage={detail.usage} />
            ) : (
              <p>Select a conversation to inspect the transcript.</p>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
