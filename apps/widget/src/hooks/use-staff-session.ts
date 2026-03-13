import { useEffect, useMemo, useState } from "react";
import {
  StaffAuthClient,
  type StaffLoginInput,
  type StaffSessionState,
} from "../services/staff-auth-client.js";

export function useStaffSession(apiBaseUrl = "") {
  const [session, setSession] = useState<StaffSessionState | null>(null);
  const client = useMemo(() => new StaffAuthClient({ apiBaseUrl }), [apiBaseUrl]);

  useEffect(() => {
    client.getSession().then((nextSession) => {
      setSession(nextSession);
    });
  }, [client]);

  async function signIn(input: StaffLoginInput) {
    await client.signIn(input);
    const nextSession = await client.getSession();
    setSession(nextSession);
  }

  async function signOut() {
    await client.signOut();
    setSession(null);
  }

  return {
    session,
    signIn,
    signOut,
  };
}
