import request from "supertest";

// Mock the on-chain wiring so the API can be tested with no live network.
// The contract returns 18-decimal balances (like the real token).
const mockContract = {
  decimals: jest.fn<Promise<number>, []>(),
  mint: jest.fn(),
  burn: jest.fn(),
  balanceOf: jest.fn(),
};

jest.mock("../src/contract/token", () => ({
  getToken: () => ({ contract: mockContract }),
}));

import { createApp } from "../src/app";

const app = createApp();

// A tx object whose .wait() resolves to a receipt with a hash.
function txReturning(hash: string) {
  return Promise.resolve({ wait: () => Promise.resolve({ hash }) });
}

const VALID_ADDRESS = "0x103481a7d9862d0024c9E5b7DB48FB0977df9c61";

beforeEach(() => {
  jest.clearAllMocks();
  mockContract.decimals.mockResolvedValue(18);
});

describe("GET /health", () => {
  it("returns 200 OK", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "OK" });
  });
});

describe("POST /mint", () => {
  it("mints tokens and returns the transaction hash", async () => {
    mockContract.mint.mockReturnValue(txReturning("0xminthash"));

    const res = await request(app)
      .post("/mint")
      .send({ to: VALID_ADDRESS, amount: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      message: "Tokens minted successfully",
      transactionHash: "0xminthash",
    });
    // 50 tokens at 18 decimals.
    expect(mockContract.mint).toHaveBeenCalledWith(
      VALID_ADDRESS,
      50000000000000000000n
    );
  });

  it("returns 400 for an invalid recipient address", async () => {
    const res = await request(app)
      .post("/mint")
      .send({ to: "not-an-address", amount: 50 });

    expect(res.status).toBe(400);
    expect(mockContract.mint).not.toHaveBeenCalled();
  });

  it("returns 400 when amount is missing", async () => {
    const res = await request(app).post("/mint").send({ to: VALID_ADDRESS });
    expect(res.status).toBe(400);
  });

  it("returns 400 for a non-positive amount", async () => {
    const res = await request(app)
      .post("/mint")
      .send({ to: VALID_ADDRESS, amount: 0 });
    expect(res.status).toBe(400);
  });
});

describe("POST /burn", () => {
  it("burns tokens and returns the transaction hash", async () => {
    mockContract.burn.mockReturnValue(txReturning("0xburnhash"));

    const res = await request(app).post("/burn").send({ amount: 20 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      message: "Tokens burned successfully",
      transactionHash: "0xburnhash",
    });
    expect(mockContract.burn).toHaveBeenCalledWith(20000000000000000000n);
  });

  it("returns 400 for an invalid amount", async () => {
    const res = await request(app).post("/burn").send({ amount: "abc" });
    expect(res.status).toBe(400);
    expect(mockContract.burn).not.toHaveBeenCalled();
  });
});

describe("GET /balance/:address", () => {
  it("returns the balance as a whole-token number", async () => {
    mockContract.balanceOf.mockResolvedValue(100000000000000000000n); // 100 tokens

    const res = await request(app).get(`/balance/${VALID_ADDRESS}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ balance: 100 });
    expect(mockContract.balanceOf).toHaveBeenCalledWith(VALID_ADDRESS);
  });

  it("returns 400 for a malformed address", async () => {
    const res = await request(app).get("/balance/0x123");
    expect(res.status).toBe(400);
    expect(mockContract.balanceOf).not.toHaveBeenCalled();
  });
});

describe("unknown routes", () => {
  it("returns 404", async () => {
    const res = await request(app).get("/does-not-exist");
    expect(res.status).toBe(404);
  });
});
