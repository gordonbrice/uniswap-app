// ─────────────────────────────────────────────────────────────────────────────
// Contract addresses per chain
// Sources:
//   V3: https://docs.uniswap.org/contracts/v3/reference/deployments
//   V4: https://docs.uniswap.org/contracts/v4/reference/deployments
// ─────────────────────────────────────────────────────────────────────────────

export const CHAIN_IDS = {
  MAINNET:  1,
  BASE:     8453,
  ARBITRUM: 42161,
  OPTIMISM: 10,
  UNICHAIN: 130,
}

// ─── Uniswap V3 Addresses ────────────────────────────────────────────────────

export const V3_ADDRESSES = {
  [CHAIN_IDS.MAINNET]: {
    factory:                 '0x1F98431c8aD98523631AE4a59f267346ea3537E8',
    swapRouter:              '0xE592427A0AEce92De3Edee1F18E0157C05861564',
    swapRouter02:            '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45',
    nonfungiblePositionMgr:  '0xC36442b4a4522E871399CD717aBDD847Ab11FE88',
    quoterV2:                '0x61fFE014bA17989E743c5F6cB21bF9697530B21e',
    tickLens:                '0xbfd8137f7d1516D3ea5cA83523914859ec47F573',
    multicall:               '0x1F98415757620B543A52E61c46B32eB19261F984',
  },
  [CHAIN_IDS.BASE]: {
    factory:                 '0x33128a8fC17869897DCE68Ed026d694621f6FDaD',
    swapRouter:              '0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5',
    swapRouter02:            '0x2626664c2603336E57B271c5C0b26F421741e481',
    nonfungiblePositionMgr:  '0x03a520b32C04BF3bEEf3FB40468Ee69E8567259a',
    quoterV2:                '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a',
    tickLens:                '0x0CdeE061c75D43c82520eD998C23ac2991c9ac6d',
    multicall:               '0x091e99cb1C49331a94dD62755D168E941AbD0693',
  },
  [CHAIN_IDS.ARBITRUM]: {
    factory:                 '0x1F98431c8aD98523631AE4a59f267346ea3537E8',
    swapRouter:              '0xE592427A0AEce92De3Edee1F18E0157C05861564',
    swapRouter02:            '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45',
    nonfungiblePositionMgr:  '0xC36442b4a4522E871399CD717aBDD847Ab11FE88',
    quoterV2:                '0x61fFE014bA17989E743c5F6cB21bF9697530B21e',
    tickLens:                '0xbfd8137f7d1516D3ea5cA83523914859ec47F573',
    multicall:               '0xadF885960B47eA2CD9B55E6DAc6B42b7Cb2806dB',
  },
  [CHAIN_IDS.OPTIMISM]: {
    factory:                 '0x1F98431c8aD98523631AE4a59f267346ea3537E8',
    swapRouter:              '0xE592427A0AEce92De3Edee1F18E0157C05861564',
    swapRouter02:            '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45',
    nonfungiblePositionMgr:  '0xC36442b4a4522E871399CD717aBDD847Ab11FE88',
    quoterV2:                '0x61fFE014bA17989E743c5F6cB21bF9697530B21e',
    tickLens:                '0xbfd8137f7d1516D3ea5cA83523914859ec47F573',
    multicall:               '0x1F98415757620B543A52E61c46B32eB19261F984',
  },
  // Unichain V3 addresses — verify at docs.uniswap.org
  [CHAIN_IDS.UNICHAIN]: {
    factory:                 '0x1F98431c8aD98523631AE4a59f267346ea3537E8',
    swapRouter02:            '0x2626664c2603336E57B271c5C0b26F421741e481',
    nonfungiblePositionMgr:  '0x03a520b32C04BF3bEEf3FB40468Ee69E8567259a',
    quoterV2:                '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a',
  },
}

// ─── Uniswap V4 Addresses ────────────────────────────────────────────────────

export const V4_ADDRESSES = {
  [CHAIN_IDS.MAINNET]: {
    poolManager:      '0x000000000004444c5dc75cB358380D2e3dE08A90',
    universalRouter:  '0x66a9893cC07D91D95644AEDD05D03f95e1dBA8Af',
    positionManager:  '0xbD216513d74C8cf14cf4747E6AaA6420FF64ee9E',
    quoter:           '0x52f0e24d1c21c8A0cB368369C2D4D3513099E3dc',
    stateView:        '0x7fFE42C4a5DEeA5b0feC41C94C136Cf115597227',
    permit2:          '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
  [CHAIN_IDS.BASE]: {
    poolManager:      '0x498581fF718922c3f8e6A244956aF099B2652b2b',
    universalRouter:  '0x6ff5693b99212da76ad316178a184ab56d299b43',
    positionManager:  '0x7C5f5A4bBd8fD63184577525326123B519429bDc',
    quoter:           '0x0d5e0F971ED27FBfF6c2837bf31316121532048D',
    stateView:        '0xA3c0c9b65baD0b08107Aa264b0f3dB444b867A71',
    permit2:          '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
  [CHAIN_IDS.ARBITRUM]: {
    poolManager:      '0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32',
    universalRouter:  '0xa51afef72154b44dc62671b8aefc09afd3b32f55',
    positionManager:  '0xd88F38F930b7A1EC6f59fBE0702C3E3d628B05B8',
    quoter:           '0x3972c00f7ed4885e145823eb7c655375d275A1C5',
    stateView:        '0x76Fd297e2D437Cd7f76d50F83eC4f7a6b5B1F9A9',
    permit2:          '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
  [CHAIN_IDS.OPTIMISM]: {
    poolManager:      '0x9a13F98Cb987694C9F086b1F5eB990e0B6Ee40B8',
    universalRouter:  '0x851116d9223fabED8e56C0E6b8Ad0c31d98B3507',
    positionManager:  '0x3C3Ea4B57a46241e54610e5f022E5c45859A1017',
    quoter:           '0xA6E67bE94E9a6b53E3aB9b6c8D7aE3F8e1e1E89d',
    stateView:        '0xf3B9A9E40F8bB0F02b28F00C5b4c7e4e4e3A8b9C',
    permit2:          '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
  // Unichain — Uniswap's L2 (verify at docs.uniswap.org/contracts/v4/reference/deployments)
  [CHAIN_IDS.UNICHAIN]: {
    poolManager:      '0x1F98400000000000000000000000000000000004',
    universalRouter:  '0xeF740bf23aCae26f6492B10de645D6B98dC8Eee',
    positionManager:  '0x4529A01c7A0410167c5740C487A8DE60232617bF',
    quoter:           '0xDa35b9ccCf80AF6A41b6A7B795E49d91c02bc32A',
    stateView:        '0x86e8631A016F9068C3f085C6f47c2D7a2B0aB7b1',
    permit2:          '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
}

// ─── Uniswap V3 Subgraph endpoints (The Graph) ───────────────────────────────

export const V3_SUBGRAPH_URLS = {
  [CHAIN_IDS.MAINNET]:  'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3',
  [CHAIN_IDS.BASE]:     'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-base',
  [CHAIN_IDS.ARBITRUM]: 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-arbitrum',
  [CHAIN_IDS.OPTIMISM]: 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3-optimism',
  [CHAIN_IDS.UNICHAIN]: null, // Subgraph may not yet be available for Unichain
}

// ─── Uniswap API (quote routing) ─────────────────────────────────────────────
export const UNISWAP_API_BASE = 'https://trading-api.uniswap.org/v1'
