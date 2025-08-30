// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./EcolabOriginNFT.sol";

/**
 * @title EcolabOriginNFTV2_Test
 * @dev A simple V2 contract ONLY FOR TESTING upgradeability.
 *      It inherits from the original and adds one new function
 *      to ensure its bytecode is different from the V1.
 *      THIS CONTRACT SHOULD NOT BE DEPLOYED TO MAINNET.
 */
contract EcolabOriginNFTV2_Test is EcolabOriginNFT {
    function version() public pure returns (string memory) {
        return "v2";
    }
}