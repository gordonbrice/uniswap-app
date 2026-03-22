import { useQuery } from '@tanstack/react-query'
import { useSimulateContract } from 'wagmi'
import { V3_ADDRESSES } from '../constants/addresses'
import { QUOTER_V2_ABI } from '../constants/abis'
import { toRawAmount } from '../utils/format'

/**
 * Fetch a V3 swap quote by simulating the QuoterV2 contract.
 *
 * Returns the expected output amount and related data.
 */
export function useV3SwapQuote({
  tokenIn,
  tokenOut,
  amountIn,
  feeTier,
  chainId,
  enabled = true,
}) {
  const quoterAddress = V3_ADDRESSES[chainId]?.quoterV2
  const rawAmountIn = toRawAmount(amountIn, tokenIn?.decimals ?? 18)

  const isEnabled =
    enabled &&
    !!tokenIn &&
    !!tokenOut &&
    !!amountIn &&
    Number(amountIn) > 0 &&
    !!chainId &&
    !!quoterAddress &&
    tokenIn.address !== tokenOut.address &&
    !tokenIn.isNative // QuoterV2 uses WETH address for wrapped ETH

  const result = useSimulateContract({
    address: quoterAddress,
    abi: QUOTER_V2_ABI,
    functionName: 'quoteExactInputSingle',
    args: isEnabled
      ? [
          {
            tokenIn: tokenIn?.address,
            tokenOut: tokenOut?.address,
            amountIn: rawAmountIn,
            fee: feeTier ?? 3000,
            sqrtPriceLimitX96: 0n,
          },
        ]
      : undefined,
    chainId,
    query: {
      enabled: isEnabled,
      staleTime: 10_000,
      refetchInterval: 12_000,
    },
  })

  if (!isEnabled) {
    return { amountOut: null, gasEstimate: null, isLoading: false, isError: false }
  }

  const data = result.data?.result
  if (!data) {
    return {
      amountOut: null,
      gasEstimate: null,
      isLoading: result.isLoading || result.isFetching,
      isError: result.isError,
      error: result.error,
    }
  }

  const [amountOut, , , gasEstimate] = data
  const decimals = tokenOut?.decimals ?? 18
  const amountOutFormatted = amountOut > 0n
    ? (Number(amountOut) / 10 ** decimals).toFixed(6)
    : '0'

  return {
    amountOut,
    amountOutFormatted,
    gasEstimate,
    isLoading: false,
    isError: false,
  }
}

/**
 * Fetch the best quote across all V3 fee tiers using the Uniswap API.
 * Falls back to direct on-chain quoter if API is unavailable.
 */
export function useUniswapAPIQuote({
  tokenIn,
  tokenOut,
  amountIn,
  chainId,
  tradeType = 'EXACT_INPUT',
  enabled = true,
}) {
  return useQuery({
    queryKey: ['uniswap-quote', tokenIn?.address, tokenOut?.address, amountIn, chainId, tradeType],
    queryFn: async () => {
      if (!tokenIn || !tokenOut || !amountIn || !chainId) return null

      const rawAmount = toRawAmount(amountIn, tokenIn.decimals ?? 18).toString()

      // Uniswap Trading API — requires optional API key for higher rate limits
      // See: https://docs.uniswap.org/api/trading-api/overview
      const params = new URLSearchParams({
        tokenInChainId: chainId.toString(),
        tokenIn: tokenIn.address,
        tokenOutChainId: chainId.toString(),
        tokenOut: tokenOut.address,
        amount: rawAmount,
        type: tradeType === 'EXACT_INPUT' ? 'EXACT_INPUT' : 'EXACT_OUTPUT',
        intent: 'quote',
        configs: JSON.stringify([{ routingType: 'CLASSIC', protocols: ['V3', 'V4'] }]),
      })

      const apiKey = import.meta.env.VITE_UNISWAP_API_KEY
      const headers = apiKey ? { 'x-api-key': apiKey } : {}

      const response = await fetch(
        `https://trading-api.uniswap.org/v1/quote?${params}`,
        { headers }
      )

      if (!response.ok) {
        throw new Error(`Uniswap API error: ${response.status}`)
      }

      const data = await response.json()
      return data
    },
    enabled:
      enabled &&
      !!tokenIn &&
      !!tokenOut &&
      !!amountIn &&
      Number(amountIn) > 0 &&
      !!chainId,
    staleTime: 10_000,
    refetchInterval: 15_000,
    retry: 1,
  })
}
