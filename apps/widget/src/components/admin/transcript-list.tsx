interface TranscriptSummary {
  id: string;
  hostDomain: string;
  lastMessageAt: string;
  status: string;
}

interface TranscriptListProps {
  items: TranscriptSummary[];
  onSelect(id: string): void;
}

export function TranscriptList({ items, onSelect }: TranscriptListProps) {
  if (items.length === 0) {
    return <p>No retained conversations are available.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Host</th>
          <th>Status</th>
          <th>Last activity</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} onClick={() => onSelect(item.id)}>
            <td>{item.hostDomain}</td>
            <td>{item.status}</td>
            <td>{item.lastMessageAt}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
