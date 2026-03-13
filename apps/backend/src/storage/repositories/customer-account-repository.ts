import { randomUUID } from "node:crypto";
import { getStorageAdapter } from "../storage-runtime.js";

export interface CustomerAccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  companyName: string;
  customerKey: string;
  widgetId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

export class CustomerAccountRepository {
  async findById(id: string) {
    return getStorageAdapter().findCustomerAccountById(id);
  }

  async findByEmail(email: string) {
    return getStorageAdapter().findCustomerAccountByEmail(email.toLowerCase());
  }

  async create(input: {
    email: string;
    passwordHash: string;
    companyName: string;
  }) {
    const normalizedEmail = input.email.toLowerCase();
    const slug = slugify(input.companyName || normalizedEmail.split("@")[0] || "customer");
    const suffix = randomUUID().slice(0, 8);

    return getStorageAdapter().insertCustomerAccount({
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      companyName: input.companyName,
      customerKey: `${slug}-${suffix}`,
      widgetId: `widget-${suffix}`,
      isActive: true,
    });
  }
}
