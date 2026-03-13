import { getStorageAdapter } from "../storage-runtime.js";

export interface StaffUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class StaffUserRepository {
  async findByEmail(email: string) {
    return getStorageAdapter().findStaffUserByEmail(email.toLowerCase());
  }

  async create(input: {
    email: string;
    passwordHash: string;
    displayName: string;
    isActive?: boolean;
  }) {
    return getStorageAdapter().insertStaffUser({
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      displayName: input.displayName,
      isActive: input.isActive ?? true,
    });
  }
}
