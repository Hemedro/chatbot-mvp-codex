export const staffSessionPolicy = {
  maxInactiveHours: 8,
  requireExplicitLogout: true,
};

export function isStaffSessionExpired(lastSeenAtIso: string, now = Date.now()) {
  const inactiveMs = now - Date.parse(lastSeenAtIso);
  return inactiveMs > staffSessionPolicy.maxInactiveHours * 60 * 60 * 1000;
}
