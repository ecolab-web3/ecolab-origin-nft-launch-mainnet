import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@openzeppelin/hardhat-upgrades";
import "dotenv/config"; // To load environment variables from .env

// Mainnet URL from .env file or directly here for simplicity if public
const MAINNET_API_URL = process.env.MAINNET_API_URL || "https://avax-mainnet.g.alchemy.com/v2/dtSDZttylDG5GsVaDvh5x";
// Snowtrace API key from .env file or the public key
const SNOWTRACE_API_KEY = process.env.SNOWTRACE_API_KEY || "snowtrace";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    hardhat: {},
    avalancheMainnet: {
      url: MAINNET_API_URL,
      // 'accounts' is not needed here, as the scripts will generate bytecode
      // for an external, air-gapped deployer.
      chainId: 43114,
    },
  },
  etherscan: {
    apiKey: {
      avalanche: SNOWTRACE_API_KEY,
    },
  },
};

export default config;