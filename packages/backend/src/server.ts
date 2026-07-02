import { createApp } from "./app";
import { loadConfig } from "./config/env";

// Validate configuration up front so misconfiguration fails loudly at boot
// rather than on the first request.
const config = loadConfig();

const app = createApp({ frontendUrl: config.frontendUrl });

app.listen(config.port, () => {
  console.log(`TestToken backend listening on port ${config.port}`);
});
