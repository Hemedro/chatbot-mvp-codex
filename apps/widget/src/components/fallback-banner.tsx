interface FallbackBannerProps {
  message: string | null;
}

export function FallbackBanner({ message }: FallbackBannerProps) {
  if (!message) {
    return null;
  }

  return <div role="status">{message}</div>;
}
