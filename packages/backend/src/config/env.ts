import dotenv from "dotenv";

dotenv.config();

export interface AppConfig {
  port: string;
  frontendUrl: string;
  rpcUrl: string;
  privateKey: string;
  tokenAddress: string;
  /** Public address of the signing wallet. Optional; derived from the key if absent. */
  walletPublic?: string;
}

/**
 * Reads and validates configuration from environment variables.
 * Throws early (at startup) with a clear message if anything required
 * for on-chain interaction is missing.
 */
export function loadConfig(): AppConfig {
  const rpcUrl = process.env.RPC_URL;
  const privateKey = process.env.PRIVATE_KEY;
  const tokenAddress = process.env.TOKEN_ADDRESS;

  const missing: string[] = [];
  if (!rpcUrl) missing.push("RPC_URL");
  if (!privateKey) missing.push("PRIVATE_KEY");
  if (!tokenAddress) missing.push("TOKEN_ADDRESS");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. ` +
        `Copy .env.example to .env and fill them in.`
    );
  }

  return {
    port: process.env.PORT || "5800",
    frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
    rpcUrl: rpcUrl!,
    privateKey: privateKey!,
    tokenAddress: tokenAddress!,
    walletPublic: process.env.WALLET_PUBLIC,
  };
}
