// index.js — minimal leaderboard listener
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const RPC = process.env.RPC_URL || 'http://127.0.0.1:8545';
const PLAYGAME_ADDR = process.env.PLAY_GAME_ADDRESS || process.env.PLAYGAME_ADDRESS || '';

app.use(cors({ origin: '*' }));
app.use(express.json());

// Try load ABI artifact (if not present, we still run server but won't subscribe)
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
    const result = resultBn.toString();
    const timestamp = Date.now();
    let player1 = null, player2 = null, stake = null;

    // best-effort to read match details (not fatal if it fails)
    try {
      const info = await playGame.matches(matchIdBn);
      player1 = info.player1;
      player2 = info.player2;
      stake = info.stake ? info.stake.toString() : null;
    } catch (_) {}

    upsert({
      matchId,
      result,
      player1,
      player2,
      stake,
      timestamp,
      blockNumber: event.blockNumber,
      txHash: event.transactionHash
    });
    console.log(`MatchResultCommitted recorded: ${matchId}`);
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

// Start server + subscribe
app.listen(PORT, () => {
  console.log(`Leaderboard listener running on http://localhost:${PORT}`);
  subscribe();
});
