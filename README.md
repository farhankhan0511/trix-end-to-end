# TriX End-to-End Project

## Overview
The TriX project is an end-to-end decentralized gaming platform that utilizes smart contracts on the blockchain. It includes a token system, game management, an API gateway, a frontend interface, and a leaderboard event listener.

## Project Structure
```
trix-end-to-end
├── contracts
│   ├── GameToken.sol
│   ├── TokenStore.sol
│   └── PlayGame.sol
├── scripts
│   └── deploy.js
├── api-gateway
│   ├── index.js
│   ├── routes
│   │   └── index.js
│   └── controllers
│       └── index.js
├── leaderboard-listener
│   └── index.js
├── frontend
│   ├── package.json
│   ├── public
│   │   └── index.html
│   └── src
│       ├── App.js
│       ├── components
│       │   └── Leaderboard.js
│       └── services
│           └── api.js
├── hardhat.config.js
├── package.json
└── README.md
```

## Smart Contracts
- **GameToken.sol**: ERC20 token with minting capabilities restricted to the TokenStore contract.
- **TokenStore.sol**: Allows users to purchase GameTokens using USDT and manage token transactions.
- **PlayGame.sol**: Manages game matches, including staking tokens and handling match results.

## Deployment
- Use the `scripts/deploy.js` to deploy the contracts to the blockchain. This script also deploys a mock USDT token for local testing.

## API Gateway
- The API gateway is built using Express and provides endpoints for:
  - Purchasing tokens
  - Starting matches
  - Submitting match results

## Frontend
- The frontend is built with React and includes components for displaying the leaderboard and managing user interactions.

## Leaderboard
- The leaderboard event listener listens for events emitted by the contracts and updates the leaderboard data in memory.

## Setup Instructions
1. Clone the repository.
2. Install dependencies:
   ```
   npm install
   ```
3. Deploy the contracts:
   ```
   npx hardhat run scripts/deploy.js --network localhost
   ```
4. Start the API gateway:
   ```
   node api-gateway/index.js
   ```
5. Run the frontend application:
   ```
   npm start
   ```

## Usage
- Access the API endpoints to interact with the smart contracts.
- Use the frontend to engage with the gaming platform and view the leaderboard.

## License
This project is licensed under the ISC License.