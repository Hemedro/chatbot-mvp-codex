import { useChatSession } from "../hooks/use-chat-session.js";
import { ChatComposer } from "./chat-composer.js";
import { FallbackBanner } from "./fallback-banner.js";
import { MessageList } from "./message-list.js";

interface ChatWidgetProps {
  apiBaseUrl: string;
  customerKey?: string;
  hostDomain: string;
  hostPageUrl: string;
}

export function ChatWidget(props: ChatWidgetProps) {
  const { messages, error, isSending, sendMessage } = useChatSession(props);

  return (
    <section aria-label="Chat widget">
      <h2>Chat</h2>
      <FallbackBanner message={error} />
      <MessageList messages={messages} />
      <ChatComposer disabled={isSending} onSubmit={sendMessage} />
    </section>
  );
}
