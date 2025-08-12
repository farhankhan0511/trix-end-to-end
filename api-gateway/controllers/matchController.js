require('dotenv').config();
const { ethers } = require('ethers');

const RPC = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const OPERATOR_PRIVATE_KEY = process.env.OPERATOR_PRIVATE_KEY;

const provider = new ethers.providers.JsonRpcProvider(RPC || 'http://127.0.0.1:8545');
const ownerWallet = new ethers.Wallet(PRIVATE_KEY || '0x'.padEnd(66, '0'), provider);
const operatorWallet = new ethers.Wallet(OPERATOR_PRIVATE_KEY || '0x'.padEnd(66, '0'), provider);

const TOKENSTORE_ADDR = process.env.TOKENSTORE_ADDRESS;
const PLAYGAME_ADDR = process.env.PLAYGAME_ADDRESS;

const TokenStoreABI = [
  'function buy(uint256 usdtAmount) external',
  'event Purchased(address indexed buyer, uint256 usdtAmount, uint256 gtOut)'
];
const PlayGameABI = [
  'function createMatch(bytes32 matchId, address p1, address p2, uint256 stake) external',
  'function commitResult(bytes32 matchId, address winner) external',
  'event MatchCreated(bytes32 indexed matchId, address indexed p1, address indexed p2, uint256 stake)',
  'event Settled(bytes32 indexed matchId, address indexed winner, uint256 amount)'
];

const tokenStore = new ethers.Contract(TOKENSTORE_ADDR || ethers.constants.AddressZero, TokenStoreABI, provider);
const playGame = new ethers.Contract(PLAYGAME_ADDR || ethers.constants.AddressZero, PlayGameABI, provider);

// GET /purchase?amount=USDT (in USDT smallest units, e.g., 1 USDT = 1e6)
// This controller returns encoded tx data for the frontend to send from the user's wallet (recommended).
// Optional query param server=true will make the server attempt to call buy() with its own signer (dev only).
const purchaseTokens = async (req, res) => {
  const { amount, server } = req.query;
  if (!amount) return res.status(400).json({ error: 'amount query missing (in USDT base units e.g., 1e6)' });

  try {
    const iface = new ethers.utils.Interface(TokenStoreABI);
    const data = iface.encodeFunctionData('buy', [ethers.BigNumber.from(amount)]);

    const txPayload = {
      to: TOKENSTORE_ADDR,
      data
    };

    if (server === 'true') {
      // DEV: server will call buy() (only works if server owns USDT or has approval from a user account)
      const signer = ownerWallet.connect(provider);
      const contractWithSigner = tokenStore.connect(signer);
      const tx = await contractWithSigner.buy(amount, { gasLimit: 300000 });
      const receipt = await tx.wait();
      return res.json({ txHash: receipt.transactionHash });
    }

    // return encoded data for front-end wallet to send
    return res.json({ to: TOKENSTORE_ADDR, data, abi: TokenStoreABI });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
};

// POST /match/start
// body: { matchId, p1, p2, stake }
const createMatch = async (req, res) => {
  const { matchId, p1, p2, stake } = req.body;
  if (!matchId || !p1 || !p2 || !stake) return res.status(400).json({ error: 'missing fields' });

  try {
    const signer = ownerWallet.connect(provider);
    const contract = playGame.connect(signer);
    const tx = await contract.createMatch(ethers.utils.id(matchId), p1, p2, stake, { gasLimit: 400000 });
    const receipt = await tx.wait();
    return res.json({ txHash: receipt.transactionHash });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
};

// POST /match/result
// body: { matchId, winner }
const submitResult = async (req, res) => {
  const { matchId, winner } = req.body;
  if (!matchId || !winner) return res.status(400).json({ error: 'missing fields' });

  try {
    const signer = operatorWallet.connect(provider);
    const contract = playGame.connect(signer);
    const tx = await contract.commitResult(ethers.utils.id(matchId), winner, { gasLimit: 400000 });
    const receipt = await tx.wait();
    return res.json({ txHash: receipt.transactionHash });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
};

module.exports = {
  purchaseTokens,
  createMatch,
  submitResult
};
