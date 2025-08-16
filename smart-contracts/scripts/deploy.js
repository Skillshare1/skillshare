const hre = require("hardhat");

async function main() {
  console.log("Deploying SkillSnap contract...");

  // Get the contract factory
  const SkillSnap = await hre.ethers.getContractFactory("SkillSnap");
  
  // Deploy the contract
  console.log("Deploying contract to network:", hre.network.name);
  const skillSnap = await SkillSnap.deploy();
  
  // Wait for deployment to finish
  await skillSnap.waitForDeployment();
  
  const contractAddress = await skillSnap.getAddress();
  
  console.log("\n🎉 SkillSnap contract deployed successfully!");
  console.log("📍 Contract Address:", contractAddress);
  console.log("🌐 Network:", hre.network.name);
  console.log("\n📋 Add this to your frontend .env file:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
  
  // Show explorer link based on network
  if (hre.network.name === "sepolia") {
    console.log(`🔍 View on Etherscan: https://sepolia.etherscan.io/address/${contractAddress}`);
    console.log("💰 Get testnet ETH: https://sepoliafaucet.com/");
  } else if (hre.network.name === "zircuit") {
    console.log(`🔍 View on Zircuit Explorer: https://explorer.zircuit.com/address/${contractAddress}`);
    console.log("💰 Get testnet ETH: https://faucet.zircuit.com/");
  } else if (hre.network.name === "localhost") {
    console.log("🏠 Running on local network");
  }
  
  // Save deployment info
  const deploymentInfo = {
    contractAddress: contractAddress,
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployedAt: new Date().toISOString(),
    deployer: (await hre.ethers.getSigners())[0].address
  };
  
  const fs = require('fs');
  fs.writeFileSync('deployment.json', JSON.stringify(deploymentInfo, null, 2));
  console.log("💾 Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
