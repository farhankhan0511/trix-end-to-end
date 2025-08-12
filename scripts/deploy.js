const hre = require("hardhat");

async function main() {
    // Deploy GameToken
    const GameToken = await hre.ethers.getContractFactory("GameToken");
    const gameToken = await GameToken.deploy();
    await gameToken.deployed();
    console.log("GameToken deployed to:", gameToken.address);

    // Deploy TokenStore
    const TokenStore = await hre.ethers.getContractFactory("TokenStore");
    const tokenStore = await TokenStore.deploy(gameToken.address);
    await tokenStore.deployed();
    console.log("TokenStore deployed to:", tokenStore.address);

    // Set TokenStore as minter for GameToken
    await gameToken.setMinter(tokenStore.address);
    console.log("TokenStore set as minter for GameToken");

    // Deploy PlayGame
    const PlayGame = await hre.ethers.getContractFactory("PlayGame");
    const playGame = await PlayGame.deploy(gameToken.address);
    await playGame.deployed();
    console.log("PlayGame deployed to:", playGame.address);

    // Deploy mock USDT token for local testing (if needed)
    // const MockUSDT = await hre.ethers.getContractFactory("MockUSDT");
    // const mockUSDT = await MockUSDT.deploy();
    // await mockUSDT.deployed();
    // console.log("Mock USDT deployed to:", mockUSDT.address);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });