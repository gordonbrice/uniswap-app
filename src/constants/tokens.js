import { Token } from '@uniswap/sdk-core'
import { CHAIN_IDS } from './addresses'

// ─── Native ETH placeholder ──────────────────────────────────────────────────
export const NATIVE_ETH = {
  chainId: 0,
  address: 'NATIVE',
  decimals: 18,
  symbol: 'ETH',
  name: 'Ether',
  logoURI: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  isNative: true,
}

// ─── ERC-20 Token lists per chain ────────────────────────────────────────────

export const TOKENS = {
  [CHAIN_IDS.MAINNET]: [
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
      decimals: 18, symbol: 'WETH', name: 'Wrapped Ether',
      logoURI: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      decimals: 6, symbol: 'USDC', name: 'USD Coin',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      decimals: 6, symbol: 'USDT', name: 'Tether USD',
      logoURI: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
      decimals: 18, symbol: 'DAI', name: 'Dai Stablecoin',
      logoURI: 'https://assets.coingecko.com/coins/images/9956/small/4943.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599',
      decimals: 8, symbol: 'WBTC', name: 'Wrapped Bitcoin',
      logoURI: 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
      decimals: 18, symbol: 'UNI', name: 'Uniswap',
      logoURI: 'https://assets.coingecko.com/coins/images/12504/small/uniswap-uni.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0',
      decimals: 18, symbol: 'wstETH', name: 'Wrapped liquid staked Ether 2.0',
      logoURI: 'https://assets.coingecko.com/coins/images/18834/small/wstETH.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0xae78736Cd615f374D3085123A210448E74Fc6393',
      decimals: 18, symbol: 'rETH', name: 'Rocket Pool ETH',
      logoURI: 'https://assets.coingecko.com/coins/images/20764/small/reth.png',
    },
    {
      chainId: CHAIN_IDS.MAINNET,
      address: '0x514910771AF9Ca656af840dff83E8264EcF986CA',
      decimals: 18, symbol: 'LINK', name: 'ChainLink Token',
      logoURI: 'https://assets.coingecko.com/coins/images/877/small/chainlink-new-logo.png',
    },
  ],

  [CHAIN_IDS.BASE]: [
    {
      chainId: CHAIN_IDS.BASE,
      address: '0x4200000000000000000000000000000000000006',
      decimals: 18, symbol: 'WETH', name: 'Wrapped Ether',
      logoURI: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    },
    {
      chainId: CHAIN_IDS.BASE,
      address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      decimals: 6, symbol: 'USDC', name: 'USD Coin',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
    {
      chainId: CHAIN_IDS.BASE,
      address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
      decimals: 18, symbol: 'DAI', name: 'Dai Stablecoin',
      logoURI: 'https://assets.coingecko.com/coins/images/9956/small/4943.png',
    },
    {
      chainId: CHAIN_IDS.BASE,
      address: '0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf',
      decimals: 8, symbol: 'cbBTC', name: 'Coinbase Wrapped BTC',
      logoURI: 'https://assets.coingecko.com/coins/images/39592/small/cbbtc.webp',
    },
    {
      chainId: CHAIN_IDS.BASE,
      address: '0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452',
      decimals: 18, symbol: 'wstETH', name: 'Wrapped liquid staked Ether 2.0',
      logoURI: 'https://assets.coingecko.com/coins/images/18834/small/wstETH.png',
    },
  ],

  [CHAIN_IDS.ARBITRUM]: [
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
      decimals: 18, symbol: 'WETH', name: 'Wrapped Ether',
      logoURI: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    },
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8',
      decimals: 6, symbol: 'USDC.e', name: 'Bridged USDC',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
      decimals: 6, symbol: 'USDC', name: 'USD Coin',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
      decimals: 6, symbol: 'USDT', name: 'Tether USD',
      logoURI: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
    },
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0x912CE59144191C1204E64559FE8253a0e49E6548',
      decimals: 18, symbol: 'ARB', name: 'Arbitrum',
      logoURI: 'https://assets.coingecko.com/coins/images/16547/small/photo_2023-03-29_21.47.00.jpeg',
    },
    {
      chainId: CHAIN_IDS.ARBITRUM,
      address: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f',
      decimals: 8, symbol: 'WBTC', name: 'Wrapped Bitcoin',
      logoURI: 'https://assets.coingecko.com/coins/images/7598/small/wrapped_bitcoin_wbtc.png',
    },
  ],

  [CHAIN_IDS.OPTIMISM]: [
    {
      chainId: CHAIN_IDS.OPTIMISM,
      address: '0x4200000000000000000000000000000000000006',
      decimals: 18, symbol: 'WETH', name: 'Wrapped Ether',
      logoURI: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    },
    {
      chainId: CHAIN_IDS.OPTIMISM,
      address: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
      decimals: 6, symbol: 'USDC', name: 'USD Coin',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
    {
      chainId: CHAIN_IDS.OPTIMISM,
      address: '0x4200000000000000000000000000000000000042',
      decimals: 18, symbol: 'OP', name: 'Optimism',
      logoURI: 'https://assets.coingecko.com/coins/images/25244/small/Optimism.png',
    },
    {
      chainId: CHAIN_IDS.OPTIMISM,
      address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58',
      decimals: 6, symbol: 'USDT', name: 'Tether USD',
      logoURI: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
    },
  ],

  [CHAIN_IDS.UNICHAIN]: [
    {
      chainId: CHAIN_IDS.UNICHAIN,
      address: '0x4200000000000000000000000000000000000006',
      decimals: 18, symbol: 'WETH', name: 'Wrapped Ether',
      logoURI: 'https://assets.coingecko.com/coins/images/2518/small/weth.png',
    },
    {
      chainId: CHAIN_IDS.UNICHAIN,
      address: '0x078D782b760474a361dDA0AF3839290b0EF57AD0',
      decimals: 6, symbol: 'USDC', name: 'USD Coin',
      logoURI: 'https://assets.coingecko.com/coins/images/6319/small/USD_Coin_icon.png',
    },
  ],
}

// ─── Helper: get Token SDK object from token metadata ────────────────────────
export function toSDKToken(token) {
  return new Token(token.chainId, token.address, token.decimals, token.symbol, token.name)
}

// ─── Fee tiers ────────────────────────────────────────────────────────────────
export const FEE_TIERS = [
  { fee: 100,  label: '0.01%', description: 'Best for stable pairs' },
  { fee: 500,  label: '0.05%', description: 'Best for stable pairs' },
  { fee: 3000, label: '0.30%', description: 'Best for most pairs' },
  { fee: 10000,label: '1.00%', description: 'Best for exotic pairs' },
]

export const V4_FEE_TIERS = [
  { fee: 100,   tickSpacing: 1,   label: '0.01%', description: 'Ultra-tight stablecoin pairs' },
  { fee: 500,   tickSpacing: 10,  label: '0.05%', description: 'Stable pairs' },
  { fee: 3000,  tickSpacing: 60,  label: '0.30%', description: 'Most pairs' },
  { fee: 10000, tickSpacing: 200, label: '1.00%', description: 'Exotic pairs' },
]
