import { getStorageAdapter } from "../storage-runtime.js";

export interface StaffReviewerRecord {
  id: string;
  ssoSubject: string;
  email: string;
  displayName: string;
  lastLoginAt: string;
}

export class StaffReviewerRepository {
  async upsertFromSession(session: { subject: string; email: string }) {
    return getStorageAdapter().upsertStaffReviewer(session);
  }
}
