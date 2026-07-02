/**
 * Integration test — runs the API against a REAL deployed TestToken contract.
 *
 * Credentials are read from `.env.test` (copy `.env.test.example`). If they are
 * absent, the on-chain tests are skipped so `npm test` stays green with no
 * setup, while a single always-on guard test documents that they were skipped.
 *
 * Run explicitly with:  npm run test:integration
 */
import path from "path";
import dotenv from "dotenv";
import request from "supertest";
import { ethers } from "ethers";

// Load .env.test from the package root (jest runs from there).
dotenv.config({ path: path.resolve(__dirname, "../.env.test") });

const { RPC_URL, PRIVATE_KEY, TOKEN_ADDRESS, WALLET_PUBLIC } = process.env;
const hasConfig = Boolean(RPC_URL && PRIVATE_KEY && TOKEN_ADDRESS);

// Gate only the on-chain tests; the describe block itself always runs.
const onChain = hasConfig ? it : it.skip;

describe("TestToken API (integration, real chain)", () => {
  if (!hasConfig) {
    it("is skipped until .env.test is configured", () => {
      // eslint-disable-next-line no-console
      console.warn(
        "[integration] Skipped on-chain tests: no .env.test. Copy " +
          "packages/backend/.env.test.example to .env.test and fill in " +
          "RPC_URL, PRIVATE_KEY, TOKEN_ADDRESS to enable them."
      );
      expect(hasConfig).toBe(false);
    });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { createApp } = require("../src/app");
  const app = createApp();
  const wallet = new ethers.Wallet(PRIVATE_KEY as string);

  onChain("pasted WALLET_PUBLIC matches the key (paste-mistake guard)", () => {
    if (!WALLET_PUBLIC) return; // optional field
    expect(ethers.getAddress(WALLET_PUBLIC)).toBe(
      ethers.getAddress(wallet.address)
    );
  });

  onChain(
    "GET /balance/:address returns a numeric balance for the wallet",
    async () => {
      const res = await request(app).get(`/balance/${wallet.address}`);
      expect(res.status).toBe(200);
      expect(typeof res.body.balance).toBe("number");
    },
    60_000
  );

  onChain(
    "POST /mint mints to the wallet and increases its balance",
    async () => {
      const before = (await request(app).get(`/balance/${wallet.address}`)).body
        .balance as number;

      const mintRes = await request(app)
        .post("/mint")
        .send({ to: wallet.address, amount: 1 });
      expect(mintRes.status).toBe(200);
      expect(mintRes.body.transactionHash).toMatch(/^0x[0-9a-fA-F]{64}$/);

      const after = (await request(app).get(`/balance/${wallet.address}`)).body
        .balance as number;
      expect(after).toBeCloseTo(before + 1, 6);
    },
    120_000
  );

  onChain(
    "POST /burn burns from the wallet and decreases its balance",
    async () => {
      const before = (await request(app).get(`/balance/${wallet.address}`)).body
        .balance as number;

      const burnRes = await request(app).post("/burn").send({ amount: 1 });
      expect(burnRes.status).toBe(200);
      expect(burnRes.body.transactionHash).toMatch(/^0x[0-9a-fA-F]{64}$/);

      const after = (await request(app).get(`/balance/${wallet.address}`)).body
        .balance as number;
      expect(after).toBeCloseTo(before - 1, 6);
    },
    120_000
  );
});
