export interface StaffSessionState {
  subject: string;
  email: string;
}

export interface StaffAuthClientConfig {
  apiBaseUrl: string;
}

export interface StaffLoginInput {
  email: string;
  password: string;
}

export class StaffAuthClient {
  constructor(private readonly config: StaffAuthClientConfig) {}

  async getSession() {
    const response = await fetch(`${this.config.apiBaseUrl}/api/auth/staff/session`, {
      credentials: "include",
    });
    if (!response.ok) {
      return null;
    }

    return (await response.json()) as StaffSessionState;
  }

  async signIn(input: StaffLoginInput) {
    const response = await fetch(`${this.config.apiBaseUrl}/api/auth/staff/login`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error("staff_auth_invalid_credentials");
    }
  }

  async signOut() {
    await fetch(`${this.config.apiBaseUrl}/api/auth/staff/logout`, {
      method: "POST",
      credentials: "include",
    });
  }
}

export function createMockStaffSession(session: StaffSessionState) {
  return session;
}
