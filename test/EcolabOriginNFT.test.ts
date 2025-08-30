// Import 'upgrades' alongside 'ethers' from the hardhat environment
import { ethers, upgrades } from "hardhat";
import { expect } from "chai";
import { EcolabOriginNFT, EcolabOriginNFTV2_Test } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("EcolabOriginNFT with Custom URI Logic", function () {
    let nft: EcolabOriginNFT;
    let owner: HardhatEthersSigner;
    let addr1: HardhatEthersSigner;
    let proxyAddress: string;

    const DEFAULT_URI = "ipfs://bafkreihmq6ri4ky6rp4esu24b7iuoy5x4xyjvkdd4sp7vccxiygn2e3t3m";

    beforeEach(async function () {
        [owner, addr1] = await ethers.getSigners();
        const NFTFactory = await ethers.getContractFactory("EcolabOriginNFT");
        
        // Deploy as a UUPS proxy using the 'upgrades' object
        nft = await upgrades.deployProxy(NFTFactory, [
            owner.address,
            "E-co.lab Origin",
            "ECORGN",
            DEFAULT_URI
        ], { kind: 'uups' }) as unknown as EcolabOriginNFT;
        await nft.waitForDeployment();
        proxyAddress = await nft.getAddress();
    });

    describe("Initialization", function () {
        it("Should initialize with correct values", async function () {
            expect(await nft.name()).to.equal("E-co.lab Origin");
            expect(await nft.symbol()).to.equal("ECORGN");
            expect(await nft.owner()).to.equal(owner.address);
            
            // Correct way to test for a specific custom error on a non-existent token
            await expect(nft.tokenURI(0))
                .to.be.revertedWithCustomError(nft, "ERC721NonexistentToken")
                .withArgs(0);
        });
        
        // Test to ensure re-initialization is blocked
        it("Should NOT allow initializing a second time", async function () {
            await expect(nft.initialize(owner.address, "a", "b", "c"))
                .to.be.revertedWithCustomError(nft, "InvalidInitialization");
        });
    });

    describe("Minting", function () {
        it("Should allow the owner to mint a token", async function () {
            await expect(nft.connect(owner).safeMint(addr1.address))
                .to.emit(nft, "Transfer")
                .withArgs(ethers.ZeroAddress, addr1.address, 0);
            
            expect(await nft.ownerOf(0)).to.equal(addr1.address);
            expect(await nft.totalSupply()).to.equal(1);
        });

        it("Should NOT allow a non-owner to mint a token", async function () {
            await expect(nft.connect(addr1).safeMint(addr1.address))
                .to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });
    });

    describe("Token URI Logic", function () {
        beforeEach(async function() {
            // Mint token 0 to addr1 for URI tests
            await nft.connect(owner).safeMint(addr1.address);
        });

        it("Should return the default URI for a newly minted token", async function () {
            expect(await nft.tokenURI(0)).to.equal(DEFAULT_URI);
        });

        it("Should allow the owner to set a custom URI and return it", async function () {
            const customURI = "ipfs://custom_uri_for_token_0";
            
            await nft.connect(owner).setTokenURI(0, customURI);
            expect(await nft.tokenURI(0)).to.equal(customURI);
        });

        it("Should NOT allow a non-owner to set a custom token URI", async function () {
            const customURI = "ipfs://hacker_uri";
            await expect(nft.connect(addr1).setTokenURI(0, customURI))
                .to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });
        
        it("Should revert when setting URI for a nonexistent token", async function () {
            await expect(nft.connect(owner).setTokenURI(1, "ipfs://..."))
                .to.be.revertedWithCustomError(nft, "ERC721NonexistentToken");
        });
    });

    describe("Upgrades", function () {
        it("Should be upgradeable by the owner", async function () {
            const implementationAddressV1 = await upgrades.erc1967.getImplementationAddress(proxyAddress);
            const NFTv2Factory = await ethers.getContractFactory("EcolabOriginNFTV2_Test");
            const nftV2 = await upgrades.upgradeProxy(proxyAddress, NFTv2Factory) as EcolabOriginNFTV2_Test;
            await nftV2.waitForDeployment();
            const implementationAddressV2 = await upgrades.erc1967.getImplementationAddress(proxyAddress);

            expect(implementationAddressV1).to.not.equal(implementationAddressV2);
            expect(await nftV2.version()).to.equal("v2");
        });

        it("Should NOT be upgradeable by a non-owner", async function () {
            const NFTv2Factory = await ethers.getContractFactory("EcolabOriginNFTV2_Test");
            
            await expect(upgrades.upgradeProxy(proxyAddress, NFTv2Factory.connect(addr1)))
                .to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
        });
    });

    // New describe block to cover the supportsInterface function
    describe("Interface Support (ERC165)", function () {
        it("Should support ERC165", async function () {
            expect(await nft.supportsInterface("0x01ffc9a7")).to.be.true;
        });

        it("Should support ERC721", async function () {
            expect(await nft.supportsInterface("0x80ac58cd")).to.be.true;
        });

        it("Should support ERC721Enumerable", async function () {
            expect(await nft.supportsInterface("0x780e9d63")).to.be.true;
        });

        it("Should NOT support a random interface", async function () {
            expect(await nft.supportsInterface("0x12345678")).to.be.false;
        });
    });
});