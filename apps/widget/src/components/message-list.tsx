import type { ChatMessage } from "@chat-widget/shared/contracts/chat";

interface MessageListProps {
  messages: ChatMessage[];
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <ul>
      {messages.map((message) => (
        <li key={message.id} data-role={message.role}>
          <strong>{message.role}:</strong> {message.content}
        </li>
      ))}
    </ul>
  );
}
