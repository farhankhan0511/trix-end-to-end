const Web3 = require('web3');
const express = require('express');
const app = express();
const port = 3000;

const web3 = new Web3('http://localhost:8545'); // Connect to local Ethereum node
const GameTokenABI = require('../../artifacts/contracts/GameToken.sol/GameToken.json').abi;
const TokenStoreABI = require('../../artifacts/contracts/TokenStore.sol/TokenStore.json').abi;
const PlayGameABI = require('../../artifacts/contracts/PlayGame.sol/PlayGame.json').abi;

const gameTokenAddress = 'YOUR_GAMETOKEN_CONTRACT_ADDRESS';
const tokenStoreAddress = 'YOUR_TOKENSTORE_CONTRACT_ADDRESS';
const playGameAddress = 'YOUR_PLAYGAME_CONTRACT_ADDRESS';

const gameTokenContract = new web3.eth.Contract(GameTokenABI, gameTokenAddress);
const tokenStoreContract = new web3.eth.Contract(TokenStoreABI, tokenStoreAddress);
const playGameContract = new web3.eth.Contract(PlayGameABI, playGameAddress);

let leaderboard = [];

const updateLeaderboard = (player, score) => {
    leaderboard.push({ player, score });
    leaderboard.sort((a, b) => b.score - a.score); // Sort leaderboard by score
};

const listenToEvents = async () => {
    playGameContract.events.MatchResult({}, (error, event) => {
        if (error) {
            console.error('Error listening to MatchResult event:', error);
            return;
        }
        const { player, score } = event.returnValues;
        updateLeaderboard(player, score);
        console.log(`Updated leaderboard: ${JSON.stringify(leaderboard)}`);
    });
};

app.get('/leaderboard', (req, res) => {
    res.json(leaderboard);
});

app.listen(port, () => {
    console.log(`Leaderboard listener running at http://localhost:${port}`);
    listenToEvents();
});