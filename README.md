# **Skill Test: Smart Contract Development and Backend Integration**

## **Objective**
The goal of this test is to evaluate your ability to:
1. Develop a simple smart contract in Solidity.
2. Connect the smart contract to a Node.js backend using **ethers.js** or **web3.js**.
3. Expose RESTful API endpoints to interact with the smart contract.

---

## **Part 1: Smart Contract Development**

### **Requirements**
1. **Create a Token Contract**:
   - **Token Name**: `TestToken`
   - **Token Symbol**: `STT`
   - **Initial Supply**: Mint `1000` tokens to the contract deployer.
   - Implement the following functions:
     - `mint(address to, uint256 amount)`  
       - Allows only the owner to mint tokens.
     - `burn(uint256 amount)`  
       - Allows users to burn tokens from their own balance.
     - `balanceOf(address account)`  
       - Returns the token balance of a given address.

2. **Technical Details**:
   - Use Solidity version `^0.8.0`.
   - Use OpenZeppelin’s **Ownable** contract for owner-based access control.
   - Deploy the smart contract to a public testnet, such as **Sepolia** or **Goerli**.

---

## **Part 2: Node.js Backend Integration**

### **Requirements**
1. **Set Up the Node.js Backend**:
   - Use **Express.js** to create the backend server.
   - Use **ethers.js** or **web3.js** to connect to the deployed smart contract.

2. **Implement the Following API Endpoints**:

### **1. Mint Tokens**
   - **Endpoint**: `POST /mint`  
   - **Request Body**:
     ```json
     {
       "to": "0xRecipientAddress",
       "amount": 50
     }
     ```
   - **Response**:
     ```json
     {
       "message": "Tokens minted successfully",
       "transactionHash": "0xTransactionHash"
     }
     ```

### **2. Burn Tokens**
   - **Endpoint**: `POST /burn`  
   - **Request Body**:
     ```json
     {
       "amount": 20
     }
     ```
   - **Response**:
     ```json
     {
       "message": "Tokens burned successfully",
       "transactionHash": "0xTransactionHash"
     }
     ```

### **3. Get Balance**
   - **Endpoint**: `GET /balance/:address`  
   - **Response**:
     ```json
     {
       "balance": 100
     }
     ```
     
---

## **Implementation**

This repository is an **npm-workspaces monorepo** with two packages:

```
packages/
├── contracts/   # TestToken (STT) Solidity contract, Hardhat tests & deploy scripts
└── backend/     # Express + ethers v6 API exposing /mint, /burn, /balance
```

**Stack:** Solidity `^0.8.20`, OpenZeppelin `ERC20` + `Ownable`, Hardhat, ethers **v6**, **TypeScript**, Express, Jest + ts-jest + Supertest.

### Prerequisites
- Node.js 18+ (developed on Node 24)
- npm 9+

### Install
```bash
npm install        # installs both workspaces from the repo root
```

### Test (no blockchain required)
```bash
npm test           # runs contract tests (Hardhat) + backend unit tests (Jest, mocked chain)
npm run test:contracts
npm run test:backend
npm run compile    # compile the Solidity contracts
```

### Integration test (against a real deployed contract)
The backend also ships an **opt-in integration suite** that drives the API
against a real, already-deployed contract. Paste your wallet/contract details
into a file and run it:

1. Copy the template and fill it in (run from the repo root):
   ```bash
   cp packages/backend/.env.test.example packages/backend/.env.test
   # from inside packages/backend, use instead:
   #   cp .env.test.example .env.test
   ```
   ```ini
   # packages/backend/.env.test
   RPC_URL=http://127.0.0.1:8545          # or your Sepolia RPC
   PRIVATE_KEY=0x...                       # wallet that owns the contract
   WALLET_PUBLIC=0x...                     # optional: asserted against the key
   TOKEN_ADDRESS=0x...                     # deployed TestToken address
   ```
2. Run it:
   ```bash
   npm run test:integration
   ```

It mints and burns 1 STT from the wallet and asserts the on-chain balance
changes. **`.env.test` is git-ignored** — never commit a real key. If the file
is missing or blank, the suite is **skipped automatically**, so plain
`npm test` always works with zero setup.

### Run end-to-end locally
1. **Start a local chain** (terminal A):
   ```bash
   npm run node:local          # Hardhat node on http://127.0.0.1:8545
   ```
2. **Deploy the contract** (terminal B):
   ```bash
   npm run deploy:local        # prints the deployed TestToken address
   ```
3. **Configure the backend**: copy `packages/backend/.env.example` to
   `packages/backend/.env` and set:
   - `RPC_URL=http://127.0.0.1:8545`
   - `PRIVATE_KEY=` one of the private keys printed by the Hardhat node
     (must be the deployer to be able to mint)
   - `TOKEN_ADDRESS=` the address from step 2
4. **Start the backend** (terminal C):
   ```bash
   npm run dev                 # hot-reloading dev server on http://localhost:5800
   # or, for a compiled production run:
   npm run build -w @testtoken/backend && npm start
   ```
5. **Exercise the API**:
   ```bash
   curl http://localhost:5800/health
   curl -X POST http://localhost:5800/mint \
     -H 'Content-Type: application/json' \
     -d '{"to":"0x70997970C51812dc3A010C7d01b50e0d17dc79C8","amount":50}'
   curl http://localhost:5800/balance/0x70997970C51812dc3A010C7d01b50e0d17dc79C8
   curl -X POST http://localhost:5800/burn \
     -H 'Content-Type: application/json' -d '{"amount":20}'
   ```

### Deploy to Sepolia
Fill `packages/contracts/.env` (`PRIVATE_KEY`, `SEPOLIA_RPC_URL`,
`ETHERSCAN_API_KEY`) and run:
```bash
npm run deploy:sepolia
```

### Design notes & assumptions
- **`balanceOf`** is inherited from OpenZeppelin's `ERC20`; no override needed.
- **`mint`** is `onlyOwner`; the backend signs with the owner's key, so its
  mint calls succeed.
- **`burn`** takes only `{ amount }` per the spec, so the **server wallet burns
  its own tokens**. If burning from an arbitrary account is desired, the
  contract would need an allowance-based `burnFrom` and the endpoint a `from`
  field.
- API amounts are expressed in **whole tokens** and converted to the 18-decimal
  base unit internally (`ethers.parseUnits` / `formatUnits`).
- The server wallet is wrapped in an ethers **`NonceManager`** so that rapid
  back-to-back writes (e.g. a mint immediately followed by a burn) get distinct,
  increasing nonces instead of colliding with a `NONCE_EXPIRED` error.

### Suggested extras (future work)
- **Dockerfile + docker-compose** to spin up the chain and backend together.
- **CI (GitHub Actions)** running both test suites + solhint/eslint on PRs.
- **OpenAPI/Swagger** documentation for the three endpoints.
- **Auth + rate limiting** on the privileged `/mint` and `/burn` routes.
- **Gas reporter & coverage thresholds** in Hardhat CI.
- **TypeScript backend** with shared TypeChain-generated contract types.
- **`GET /transfers`** endpoint that indexes `Transfer` events.
- **Minimal React frontend** package to demo the API.
