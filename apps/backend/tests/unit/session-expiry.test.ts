import { describe, expect, it } from "vitest";
import { isStaffSessionExpired } from "../../src/auth/session-policy.js";

describe("staff session expiry", () => {
  it("expires sessions inactive for more than 8 hours", () => {
    const nineHoursAgo = new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString();
    expect(isStaffSessionExpired(nineHoursAgo)).toBe(true);
  });

  it("keeps active sessions valid within the inactivity window", () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    expect(isStaffSessionExpired(oneHourAgo)).toBe(false);
  });
});
