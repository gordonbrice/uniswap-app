import { useBalance, useReadContract } from 'wagmi'
import { ERC20_ABI } from '../constants/abis'

/**
 * Returns the balance of a token for an address.
 * Handles both native ETH and ERC-20 tokens.
 */
export function useTokenBalance(address, token, chainId) {
  const isNative = !token || token.isNative || token.address === 'NATIVE'

  // Native ETH balance
  const nativeResult = useBalance({
    address,
    chainId,
    query: { enabled: !!address && isNative },
  })

  // ERC-20 balance
  const erc20Result = useReadContract({
    address: token?.address,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [address],
    chainId,
    query: { enabled: !!address && !!token?.address && !isNative },
  })

  if (isNative) {
    return {
      raw: nativeResult.data?.value ?? 0n,
      formatted: nativeResult.data?.formatted ?? '0',
      decimals: 18,
      isLoading: nativeResult.isLoading,
      isError: nativeResult.isError,
    }
  }

  const raw = erc20Result.data ?? 0n
  const decimals = token?.decimals ?? 18
  const formatted = raw > 0n
    ? (Number(raw) / 10 ** decimals).toFixed(4)
    : '0'

  return {
    raw,
    formatted,
    decimals,
    isLoading: erc20Result.isLoading,
    isError: erc20Result.isError,
  }
}
