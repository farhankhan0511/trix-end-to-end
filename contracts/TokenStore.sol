// filepath: trix-end-to-end/contracts/TokenStore.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TokenStore is Ownable {
    IERC20 public usdt;
    IERC20 public gameToken;

    event TokensPurchased(address indexed buyer, uint256 amount);
    event USDTWithdrawn(address indexed owner, uint256 amount);

    constructor(IERC20 _usdt, IERC20 _gameToken) {
        usdt = _usdt;
        gameToken = _gameToken;
    }

    function buyTokens(uint256 usdtAmount) external {
        require(usdtAmount > 0, "Amount must be greater than zero");
        uint256 tokenAmount = usdtAmount; // Assuming 1 USDT = 1 GameToken for simplicity
        require(gameToken.balanceOf(address(this)) >= tokenAmount, "Not enough tokens available");

        usdt.transferFrom(msg.sender, address(this), usdtAmount);
        gameToken.transfer(msg.sender, tokenAmount);

        emit TokensPurchased(msg.sender, tokenAmount);
    }

    function withdrawUSDT(uint256 amount) external onlyOwner {
        require(amount > 0, "Amount must be greater than zero");
        usdt.transfer(owner(), amount);

        emit USDTWithdrawn(owner(), amount);
    }
}