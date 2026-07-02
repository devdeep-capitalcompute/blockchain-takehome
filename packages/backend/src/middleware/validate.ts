import { ethers } from "ethers";

export class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/** Ensures a value is a valid EVM address. Returns the checksummed address. */
export function requireAddress(value: unknown, field: string): string {
  if (typeof value !== "string" || !ethers.isAddress(value)) {
    throw new ValidationError(`"${field}" must be a valid Ethereum address`);
  }
  return ethers.getAddress(value);
}

/**
 * Ensures a value is a positive amount (number or numeric string).
 * Returns it as a string so it can be safely passed to ethers.parseUnits.
 */
export function requireAmount(value: unknown, field: string): string {
  if (value === undefined || value === null || value === "") {
    throw new ValidationError(`"${field}" is required`);
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new ValidationError(`"${field}" must be a positive number`);
  }
  return String(value);
}
