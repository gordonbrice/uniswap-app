import { http, createConfig } from 'wagmi'
import { mainnet, base, arbitrum, optimism } from 'wagmi/chains'
import { connectorsForWallets } from '@rainbow-me/rainbowkit'
import {
  metaMaskWallet,
  coinbaseWallet,
  walletConnectWallet,
  rainbowWallet,
  injectedWallet,
  safeWallet,
} from '@rainbow-me/rainbowkit/wallets'

// ─── Unichain mainnet (chain ID 130) ─────────────────────────────────────────
// NOTE: Verify the latest RPC URLs and explorer links at https://docs.unichain.org
export const unichain = {
  id: 130,
  name: 'Unichain',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://mainnet.unichain.org'] },
    public:  { http: ['https://mainnet.unichain.org'] },
  },
  blockExplorers: {
    default: { name: 'Uniscan', url: 'https://uniscan.xyz' },
  },
  contracts: {},
}

// ─── WalletConnect project ID ─────────────────────────────────────────────────
// Get yours free at https://cloud.walletconnect.com
const WALLETCONNECT_PROJECT_ID = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID'

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recommended',
      wallets: [metaMaskWallet, coinbaseWallet, rainbowWallet],
    },
    {
      groupName: 'More',
      wallets: [walletConnectWallet, injectedWallet, safeWallet],
    },
  ],
  {
    appName: 'UniDEX',
    projectId: WALLETCONNECT_PROJECT_ID,
  }
)

export const SUPPORTED_CHAINS = [mainnet, base, arbitrum, optimism, unichain]

export const wagmiConfig = createConfig({
  chains: SUPPORTED_CHAINS,
  connectors,
  transports: {
    [mainnet.id]:  http(import.meta.env.VITE_ETH_RPC    || 'https://eth.llamarpc.com'),
    [base.id]:     http(import.meta.env.VITE_BASE_RPC   || 'https://mainnet.base.org'),
    [arbitrum.id]: http(import.meta.env.VITE_ARB_RPC    || 'https://arb1.arbitrum.io/rpc'),
    [optimism.id]: http(import.meta.env.VITE_OP_RPC     || 'https://mainnet.optimism.io'),
    [unichain.id]: http('https://mainnet.unichain.org'),
  },
  ssr: false,
})
