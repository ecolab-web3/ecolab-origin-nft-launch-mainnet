import { ethers } from "hardhat";
import fs from "fs";

async function main() {
    console.log("Preparing deployment bytecode for EcolabOriginNFT (UUPS Proxy)...");

    // --- CONFIGURATIONS ---
    const implementationAddress = "0xIMPLEMENTATION_ADDRESS_HERE"; // <-- CHANGE THIS
    const initialOwner = "0xYOUR_ADMIN_ADDRESS_HERE"; // <-- CHANGE THIS
    const name = "E-co.lab Origin";
    const symbol = "ECORGN";
    // This is now the default URI for all tokens until they are individually updated.
    const defaultURI = "ipfs://bafkreihmq6ri4ky6rp4esu24b7iuoy5x4xyjvkdd4sp7vccxiygn2e3t3m"; // <-- CONFIRMED

    if (implementationAddress === "0xIMPLEMENTATION_ADDRESS_HERE" || initialOwner === "0xYOUR_ADMIN_ADDRESS_HERE") {
        throw new Error("Please replace the placeholder addresses in the script.");
    }

    const NFTFactory = await ethers.getContractFactory("EcolabOriginNFT");
    // Encode the new initialize function signature
    const initializerData = NFTFactory.interface.encodeFunctionData("initialize", [
        initialOwner, name, symbol, defaultURI
    ]);

    const ERC1967ProxyFactory = await ethers.getContractFactory("ERC1967Proxy");
    const proxyDeploymentData = ERC1967ProxyFactory.getDeployTransaction(implementationAddress, initializerData).data;

    fs.writeFileSync("2-nft-proxy-deployment-data.txt", proxyDeploymentData as string);

    console.log("\n✅ Proxy deployment bytecode saved to 2-nft-proxy-deployment-data.txt");
    console.log("Use this bytecode in the E-co.lab Simple Deployer to deploy the proxy contract.");
}

main().catch(error => { console.error(error); process.exit(1); });