import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  define: {
    // Required for some web3 libraries
    global: 'globalThis',
  },
  optimizeDeps: {
    include: [
      'wagmi',
      'viem',
      '@rainbow-me/rainbowkit',
      '@uniswap/sdk-core',
      '@uniswap/v3-sdk',
      '@uniswap/v4-sdk',
    ],
  },
})
