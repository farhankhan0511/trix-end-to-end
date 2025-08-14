require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 4000;
const cors = require('cors');
app.use(cors());

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api', routes);



// index.js — minimal leaderboard listener


const { ethers } = require('ethers');
const path = require('path');

const RPC = process.env.RPC_URL || 'http://127.0.0.1:8545';
const PLAYGAME_ADDR = process.env.PLAY_GAME_ADDRESS || process.env.PLAYGAME_ADDRESS || '';



let PlayGameABI = null;
try {
  const artifactPath = path.join(__dirname, '..', 'artifacts', 'contracts', 'PlayGame.sol', 'PlayGame.json');
  PlayGameABI = require(artifactPath).abi;
} catch (err) {
  console.warn('PlayGame ABI not found: events will be disabled until artifact is available.');
}

// Provider + contract (only if ABI + address available)
const provider = new ethers.providers.JsonRpcProvider(RPC);
let playGame = null;
if (PlayGameABI && PLAYGAME_ADDR) {
  playGame = new ethers.Contract(PLAYGAME_ADDR, PlayGameABI, provider);
} else {
  if (!PLAYGAME_ADDR) console.warn('PLAY_GAME_ADDRESS not set — event subscription disabled.');
}

// In-memory store
const leaderboard = [];

// Upsert utility (keeps latest entry per matchId)
const upsert = (entry) => {
  const idx = leaderboard.findIndex(e => e.matchId === entry.matchId);
  if (idx === -1) leaderboard.push(entry);
  else leaderboard[idx] = { ...leaderboard[idx], ...entry };
  // keep most recent first
  leaderboard.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
};

// Subscribe events if possible
const subscribe = () => {
  if (!playGame) return;

playGame.on('MatchResultCommitted', async (matchIdBn, resultBn, event) => {
  const matchId = matchIdBn.toString();
  const result = Number(resultBn.toString()); // 1 or 2 (or whatever your contract uses)
  const timestamp = Date.now();

  // Try to fetch match info
  let player1 = null, player2 = null, stake = null;
  try {
    const info = await playGameContract.matches(matchIdBn);
    player1 = info.player1;
    player2 = info.player2;
    stake = info.stake ? info.stake.toString() : null;
  } catch (err) {
    console.warn('Could not fetch match details for', matchId, err && err.message);
  }

  // Map numeric result -> winner address
  let winnerAddress = null;
  if (result === 1) winnerAddress = player1;
  else if (result === 2) winnerAddress = player2;
  // else winnerAddress stays null (e.g., draw or custom result codes)

  upsert({
    matchId,
    result,
    winner: winnerAddress,
    player1,
    player2,
    stake,
    timestamp,
    txHash: event.transactionHash,
    blockNumber: event.blockNumber
  });
});

  playGame.on('MatchCreated', (matchIdBn, p1, p2, stakeBn, event) => {
    upsert({
      matchId: matchIdBn.toString(),
      result: null,
      player1: p1,
      player2: p2,
      stake: stakeBn ? stakeBn.toString() : null,
      timestamp: Date.now(),
      createdBlock: event.blockNumber
    });
    console.log(`MatchCreated: ${matchIdBn.toString()}`);
  });

  playGame.on('StakeRefunded', (matchIdBn, player, event) => {
    upsert({
      matchId: matchIdBn.toString(),
      result: 'REFUNDED',
      refundedTo: player,
      timestamp: Date.now(),
      txHash: event.transactionHash
    });
    console.log(`StakeRefunded: ${matchIdBn.toString()} -> ${player}`);
  });
};

// Leaderboard endpoint
app.get('/leaderboard', (req, res) => {
  res.json({
    network: RPC,
    playGameAddress: PLAYGAME_ADDR || null,
    count: leaderboard.length,
    data: leaderboard
  });
});

app.listen(PORT, () => {
    console.log(`API Gateway is running on http://localhost:${PORT}`);
    subscribe();
});