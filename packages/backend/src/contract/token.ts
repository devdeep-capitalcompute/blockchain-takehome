import {
  ethers,
  Contract,
  JsonRpcProvider,
  Wallet,
  NonceManager,
} from "ethers";
import { loadConfig } from "../config/env";
import abi from "../abi/TestToken.json";

export interface TokenConnection {
  provider: JsonRpcProvider;
  wallet: Wallet;
  /** The wallet wrapped in a NonceManager, used as the contract signer. */
  signer: NonceManager;
  contract: Contract;
}

/**
 * Lazily builds and caches the ethers provider, signer wallet, and contract
 * instance. The wallet is the contract owner and signs all write transactions
 * (mint / burn).
 *
 * The wallet is wrapped in a {@link NonceManager} so that rapid back-to-back
 * writes (e.g. a mint immediately followed by a burn) each get a fresh,
 * monotonically increasing nonce instead of both reading the same "latest"
 * nonce and colliding (NONCE_EXPIRED).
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
  const signer = new NonceManager(wallet);
  const contract = new ethers.Contract(config.tokenAddress, abi, signer);

  cached = { provider, wallet, signer, contract };
  return cached;
}
