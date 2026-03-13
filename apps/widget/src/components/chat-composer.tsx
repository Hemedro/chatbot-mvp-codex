import { FormEvent, useState } from "react";

interface ChatComposerProps {
  disabled?: boolean;
  onSubmit(content: string): Promise<void> | void;
}

export function ChatComposer({ disabled, onSubmit }: ChatComposerProps) {
  const [content, setContent] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content.trim()) {
      return;
    }

    await onSubmit(content);
    setContent("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea value={content} onChange={(event) => setContent(event.target.value)} disabled={disabled} />
      <button type="submit" disabled={disabled}>
        Send
      </button>
    </form>
  );
}
