interface TranscriptMessage {
  id: string;
  role: string;
  content: string;
  fallbackReason: string;
}

interface TranscriptUsage {
  provider: string;
  modelRoute: string;
  budgetOutcome: string;
}

interface TranscriptDetailProps {
  messages: TranscriptMessage[];
  usage: TranscriptUsage[];
}

export function TranscriptDetail({ messages, usage }: TranscriptDetailProps) {
  return (
    <section>
      <h3>Transcript detail</h3>
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.role}:</strong> {message.content}
            {message.fallbackReason !== "none" ? ` (${message.fallbackReason})` : ""}
          </li>
        ))}
      </ul>
      <h4>Usage</h4>
      <ul>
        {usage.map((entry, index) => (
          <li key={`${entry.provider}-${index}`}>
            {entry.provider} / {entry.modelRoute} / {entry.budgetOutcome}
          </li>
        ))}
      </ul>
    </section>
  );
}
