// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts-upgradeable/token/ERC721/extensions/ERC721EnumerableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title EcolabOriginNFT
 * @dev The sovereign ERC-721 token contract for E-co.lab Origin.
 *      Supports a default URI for all tokens and allows individual token URIs
 *      to be set later for a reveal/update event.
 */
contract EcolabOriginNFT is Initializable, ERC721EnumerableUpgradeable, OwnableUpgradeable, UUPSUpgradeable {
    
    // The single metadata URI for all tokens before the reveal/update event.
    string private _defaultURI;
    
    // Mapping from token ID to a custom metadata URI.
    mapping(uint256 => string) private _tokenURIs;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Initializes the contract.
     * @param initialOwner The wallet address that will have administrative rights.
     * @param name The public name of the NFT collection.
     * @param symbol The public symbol of the NFT collection.
     * @param defaultURI The single metadata URI for all tokens at mint time.
     */
    function initialize(address initialOwner, string memory name, string memory symbol, string memory defaultURI) public initializer {
        __ERC721_init(name, symbol);
        __ERC721Enumerable_init();
        __Ownable_init(initialOwner);
        __UUPSUpgradeable_init();
        _defaultURI = defaultURI;
    }

    /**
     * @dev Overrides the standard tokenURI function to implement our custom logic.
     *      It first checks for a custom URI for the specific token.
     *      If none is set, it returns the default URI.
     */
    // CORRECTED: The override list now only specifies ERC721Upgradeable.
    function tokenURI(uint256 tokenId) public view override(ERC721Upgradeable) returns (string memory) {
        if (tokenId >= totalSupply()) {
            revert ERC721NonexistentToken(tokenId);
        }
        string memory customURI = _tokenURIs[tokenId];
        
        // If a custom URI is set for this token, return it.
        if (bytes(customURI).length > 0) {
            return customURI;
        }
        
        // Otherwise, return the default URI.
        return _defaultURI;
    }

    /**
     * @dev An owner-only function to set or update the URI for a specific token.
     *      This is the function you will use during the "reveal" event.
     */
    function setTokenURI(uint256 tokenId, string memory uri) public onlyOwner {
        if (tokenId >= totalSupply()) {
            revert ERC721NonexistentToken(tokenId);
        }
        _tokenURIs[tokenId] = uri;
    }

    /**
     * @dev Allows the contract owner to mint new tokens.
     */
    function safeMint(address to) public onlyOwner {
        uint256 tokenId = totalSupply();
        _safeMint(to, tokenId);
    }
    
    /**
     * @dev See {IERC165-supportsInterface}.
     */
    // CORRECTED: The override list now only specifies the relevant parent.
    function supportsInterface(bytes4 interfaceId) public view override(ERC721EnumerableUpgradeable) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
}