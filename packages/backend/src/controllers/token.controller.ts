import { Request, Response } from "express";
import { ethers, Contract } from "ethers";
import { getToken } from "../contract/token";
import { requireAddress, requireAmount } from "../middleware/validate";

// The token's decimals rarely change, so cache them after the first read to
// avoid an extra RPC call on every request.
let cachedDecimals: number | null = null;
async function getDecimals(contract: Contract): Promise<number> {
  if (cachedDecimals === null) {
    cachedDecimals = Number(await contract.decimals());
  }
  return cachedDecimals;
}

/**
 * POST /mint  { to, amount }
 * Mints `amount` whole tokens to `to`. Owner-only (enforced on-chain by the
 * server signer being the contract owner).
 */
export async function mint(req: Request, res: Response): Promise<void> {
  const to = requireAddress(req.body.to, "to");
  const amount = requireAmount(req.body.amount, "amount");

  const { contract } = getToken();
  const decimals = await getDecimals(contract);

  const tx = await contract.mint(to, ethers.parseUnits(amount, decimals));
  const receipt = await tx.wait();

  res.status(200).json({
    message: "Tokens minted successfully",
    transactionHash: receipt.hash,
  });
}

/**
 * POST /burn  { amount }
 * Burns `amount` whole tokens from the server wallet's own balance.
 * (The README body has no "from" field, so the signing wallet burns its own
 * tokens.)
 */
export async function burn(req: Request, res: Response): Promise<void> {
  const amount = requireAmount(req.body.amount, "amount");

  const { contract } = getToken();
  const decimals = await getDecimals(contract);

  const tx = await contract.burn(ethers.parseUnits(amount, decimals));
  const receipt = await tx.wait();

  res.status(200).json({
    message: "Tokens burned successfully",
    transactionHash: receipt.hash,
  });
}

/**
 * GET /balance/:address
 * Returns the whole-token balance of `address`.
 */
export async function balance(req: Request, res: Response): Promise<void> {
  const address = requireAddress(req.params.address, "address");

  const { contract } = getToken();
  const decimals = await getDecimals(contract);

  const raw = await contract.balanceOf(address);
  res.status(200).json({
    balance: Number(ethers.formatUnits(raw, decimals)),
  });
}
