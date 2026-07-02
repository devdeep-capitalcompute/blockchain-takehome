// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title TestToken (STT)
/// @notice A minimal ERC-20 token used for the skill test.
///         - 1000 STT are minted to the deployer at construction.
///         - Only the owner may mint new tokens.
///         - Any holder may burn tokens from their own balance.
/// @dev `balanceOf`, `transfer`, `totalSupply`, etc. are inherited from
///      OpenZeppelin's ERC20 implementation.
contract TestToken is ERC20, Ownable {
    /// @notice Initial supply minted to the deployer, expressed in whole tokens.
    uint256 public constant INITIAL_SUPPLY = 1000;

    /// @param initialOwner Address that receives the initial supply and owner role.
    constructor(address initialOwner) ERC20("TestToken", "STT") Ownable(initialOwner) {
        _mint(initialOwner, INITIAL_SUPPLY * 10 ** decimals());
    }

    /// @notice Mint new tokens to an address. Restricted to the owner.
    /// @param to Recipient of the newly minted tokens.
    /// @param amount Amount to mint, in the token's smallest unit (wei-equivalent).
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /// @notice Burn tokens from the caller's own balance.
    /// @param amount Amount to burn, in the token's smallest unit.
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
