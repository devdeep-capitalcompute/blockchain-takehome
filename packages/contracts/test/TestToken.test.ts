import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("TestToken (STT)", () => {
  // Deploys a fresh token before each test that uses it.
  async function deployTokenFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const TestToken = await ethers.getContractFactory("TestToken");
    const token = await TestToken.deploy(owner.address);
    await token.waitForDeployment();

    const decimals = await token.decimals();
    const oneToken = 10n ** BigInt(decimals);
    const initialSupply = 1000n * oneToken;

    return { token, owner, alice, bob, decimals, oneToken, initialSupply };
  }

  describe("Deployment", () => {
    it("has the correct name and symbol", async () => {
      const { token } = await loadFixture(deployTokenFixture);
      expect(await token.name()).to.equal("TestToken");
      expect(await token.symbol()).to.equal("STT");
    });

    it("uses 18 decimals", async () => {
      const { token } = await loadFixture(deployTokenFixture);
      expect(await token.decimals()).to.equal(18);
    });

    it("mints 1000 STT to the deployer as initial supply", async () => {
      const { token, owner, initialSupply } = await loadFixture(deployTokenFixture);
      expect(await token.totalSupply()).to.equal(initialSupply);
      expect(await token.balanceOf(owner.address)).to.equal(initialSupply);
    });

    it("sets the deployer as the owner", async () => {
      const { token, owner } = await loadFixture(deployTokenFixture);
      expect(await token.owner()).to.equal(owner.address);
    });
  });

  describe("mint", () => {
    it("lets the owner mint tokens to any address", async () => {
      const { token, alice, oneToken, initialSupply } = await loadFixture(deployTokenFixture);
      const amount = 50n * oneToken;

      await expect(token.mint(alice.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, alice.address, amount);

      expect(await token.balanceOf(alice.address)).to.equal(amount);
      expect(await token.totalSupply()).to.equal(initialSupply + amount);
    });

    it("reverts when a non-owner tries to mint", async () => {
      const { token, alice, oneToken } = await loadFixture(deployTokenFixture);
      await expect(
        token.connect(alice).mint(alice.address, 1n * oneToken)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });

  describe("burn", () => {
    it("lets a holder burn tokens from their own balance", async () => {
      const { token, owner, oneToken, initialSupply } = await loadFixture(deployTokenFixture);
      const amount = 20n * oneToken;

      await expect(token.burn(amount))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, ethers.ZeroAddress, amount);

      expect(await token.balanceOf(owner.address)).to.equal(initialSupply - amount);
      expect(await token.totalSupply()).to.equal(initialSupply - amount);
    });

    it("reverts when burning more than the balance", async () => {
      const { token, alice, oneToken } = await loadFixture(deployTokenFixture);
      // Alice has no tokens.
      await expect(
        token.connect(alice).burn(1n * oneToken)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });
  });

  describe("balanceOf", () => {
    it("returns the balance of a funded and an empty address", async () => {
      const { token, owner, bob, initialSupply } = await loadFixture(deployTokenFixture);
      expect(await token.balanceOf(owner.address)).to.equal(initialSupply);
      expect(await token.balanceOf(bob.address)).to.equal(0n);
    });
  });
});
