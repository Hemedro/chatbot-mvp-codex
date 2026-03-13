import { StaffUserRepository } from "../src/storage/repositories/staff-user-repository.js";
import { hashPassword } from "../src/auth/password.js";
import { loadBackendRuntimeConfig } from "../src/config/runtime.js";

function printUsage() {
  console.error(
    "Usage: pnpm --filter @chat-widget/backend create:staff-user --email <email> --password <password> [--name <display name>]",
  );
}

function readFlag(flag: string) {
  const index = process.argv.indexOf(flag);
  if (index === -1) {
    return null;
  }

  return process.argv[index + 1] ?? null;
}

async function main() {
  const config = loadBackendRuntimeConfig();
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL is required to create a persistent staff user.");
  }

  const email = readFlag("--email")?.trim().toLowerCase() ?? "";
  const password = readFlag("--password") ?? "";
  const displayName = readFlag("--name")?.trim() || email.split("@")[0] || "staff";

  if (!email || !password) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  const repository = new StaffUserRepository();
  const passwordHash = await hashPassword(password);
  const user = await repository.create({
    email,
    passwordHash,
    displayName,
    isActive: true,
  });

  console.log(
    JSON.stringify(
      {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        isActive: user.isActive,
      },
      null,
      2,
    ),
  );
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(message);
  process.exitCode = 1;
});
