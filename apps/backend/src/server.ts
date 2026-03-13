import { buildApp } from "./app.js";
import { loadBackendRuntimeConfig } from "./config/runtime.js";

async function main() {
  const config = loadBackendRuntimeConfig();
  const app = buildApp();
  await app.listen({ host: "0.0.0.0", port: config.port });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
