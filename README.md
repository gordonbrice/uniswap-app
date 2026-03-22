# UniDEX — Uniswap V3/V4 Trading App

A full-featured React dApp for trading and providing liquidity on Uniswap V3 and V4 across Ethereum, Base, Arbitrum, Optimism, and Unichain.

## Features

- **Token Swap** — Swap any ERC-20 token using Uniswap V3/V4. Routes quotes through the Uniswap Trading API with a direct on-chain QuoterV2 fallback.
- **Liquidity Management** — Add concentrated liquidity positions with custom price ranges and fee tiers. Supports V3 NonfungiblePositionManager and V4 PositionManager.
- **Pool Explorer** — Browse top pools by TVL, volume, and estimated APY via The Graph subgraph.
- **Portfolio** — View your token balances and open V3 LP positions with fee accrual data.
- **Multi-chain** — Ethereum Mainnet, Base, Arbitrum, Optimism, and Unichain.
- **Wallet** — MetaMask, Coinbase Wallet, Rainbow, WalletConnect, and any injected wallet via RainbowKit.

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 18 + Vite |
| Wallet / Web3 | wagmi v2 + viem + RainbowKit v2 |
| Uniswap V3 | @uniswap/v3-sdk + @uniswap/sdk-core |
| Uniswap V4 | @uniswap/v4-sdk |
| Routing | Uniswap Trading API |
| Pool Data | The Graph (Uniswap V3 subgraphs) |
| Styling | Tailwind CSS |
| State | Zustand + @tanstack/react-query |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local and add your WalletConnect project ID

# 3. Start dev server
npm run dev
```

Open http://localhost:5173 in your browser.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_WALLETCONNECT_PROJECT_ID` | Yes | From https://cloud.walletconnect.com |
| `VITE_UNISWAP_API_KEY` | No | From https://hub.uniswap.org — increases rate limits |
| `VITE_ETH_RPC` | No | Custom Ethereum RPC URL |
| `VITE_BASE_RPC` | No | Custom Base RPC URL |
| `VITE_ARB_RPC` | No | Custom Arbitrum RPC URL |
| `VITE_OP_RPC` | No | Custom Optimism RPC URL |

## Architecture

```
src/
├── config/
│   └── wagmi.js            # wagmi config, chain definitions
├── constants/
│   ├── addresses.js         # V3 + V4 contract addresses per chain
│   ├── tokens.js            # Token lists + fee tiers
│   └── abis.js              # Minimal contract ABIs
├── hooks/
│   ├── useTokenBalance.js   # ERC-20 + native ETH balances
│   ├── useSwapQuote.js      # V3 on-chain + Uniswap API quotes
│   ├── useTokenApproval.js  # ERC-20 approval workflow
│   ├── usePools.js          # Subgraph pool queries
│   └── usePositions.js      # V3 LP position data
├── components/
│   ├── Navbar.jsx            # Navigation + wallet button
│   ├── Layout.jsx            # Page shell
│   ├── TokenSelector.jsx     # Token search modal
│   ├── SlippageSettings.jsx  # Settings popup
│   └── TransactionStatus.jsx # Tx confirmation modal
├── pages/
│   ├── SwapPage.jsx          # Swap interface
│   ├── LiquidityPage.jsx     # Add/remove liquidity
│   ├── PoolExplorer.jsx      # Pool browser + stats
│   └── Portfolio.jsx         # Balances + positions
└── utils/
    ├── format.js             # Number/address formatting
    └── prices.js             # Price math helpers
```

## Uniswap V3 vs V4

### V3 (default)
- Concentrated liquidity in ERC-721 NFT positions
- Separate pool contracts per pair/fee tier
- Swap via `SwapRouter02.exactInputSingle()`
- Liquidity via `NonfungiblePositionManager.mint()`

### V4
- All pools managed by a single `PoolManager` contract
- Flash accounting — net delta settlement per transaction
- **Hooks** — custom smart contracts run at swap/liquidity lifecycle events
- Lower gas due to singleton architecture
- `UniversalRouter` handles all swap routing
- `PositionManager` manages V4 NFT positions

## Notes

- **Contract addresses** are sourced from official Uniswap docs and may be updated. Always verify at https://docs.uniswap.org before deploying to mainnet.
- **Unichain** is Uniswap's own L2 — verify chain ID and contract addresses at https://docs.unichain.org.
- The app uses **The Graph** for historical pool/position data. Subgraph availability varies by chain.
- For production use, add your own RPC endpoints and Uniswap API key for better reliability.
