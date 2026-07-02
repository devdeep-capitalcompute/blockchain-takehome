import { ethers, Contract, JsonRpcProvider, Wallet } from "ethers";
import { loadConfig } from "../config/env";
import abi from "../abi/TestToken.json";

export interface TokenConnection {
  provider: JsonRpcProvider;
  wallet: Wallet;
  contract: Contract;
}

/**
 * Lazily builds and caches the ethers provider, signer wallet, and contract
 * instance. The wallet is the contract owner and signs all write transactions
 * (mint / burn).
 *
 * Lazy initialization keeps the module importable in tests (which mock it)
 * without requiring a live RPC connection or configured secrets.
 */
let cached: TokenConnection | null = null;

export function getToken(): TokenConnection {
  if (cached) return cached;

  const config = loadConfig();
  const provider = new ethers.JsonRpcProvider(config.rpcUrl);
  const wallet = new ethers.Wallet(config.privateKey, provider);
  const contract = new ethers.Contract(config.tokenAddress, abi, wallet);

  cached = { provider, wallet, contract };
  return cached;
}
