import { ethers, network, run } from "hardhat";

/**
 * Deploys the TestToken contract.
 *
 * The deployer (accounts[0]) becomes the owner and receives the 1000 STT
 * initial supply. On public networks the script waits for a few block
 * confirmations and then attempts Etherscan verification.
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying TestToken with account: ${deployer.address}`);

  const TestToken = await ethers.getContractFactory("TestToken");
  const token = await TestToken.deploy(deployer.address);
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log(`TestToken (STT) deployed to: ${address}`);

  // Etherscan verification only makes sense on public networks and needs an
  // API key. Skip (with a clear reason) otherwise.
  const isLocal = network.name === "hardhat" || network.name === "localhost";
  if (isLocal) {
    console.log("Local network — skipping Etherscan verification.");
    return;
  }
  if (!process.env.ETHERSCAN_API_KEY) {
    console.log(
      "ETHERSCAN_API_KEY not set — skipping verification. " +
        `To verify later, run:\n` +
        `  npx hardhat verify --network ${network.name} ${address} ${deployer.address}`
    );
    return;
  }

  console.log("Waiting for confirmations before verification...");
  await token.deploymentTransaction()?.wait(5);

  try {
    await run("verify:verify", {
      address,
      constructorArguments: [deployer.address],
    });
    console.log("Contract verified on Etherscan.");
  } catch (error) {
    console.warn(
      `Verification failed (this is non-fatal): ${(error as Error).message}`
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
