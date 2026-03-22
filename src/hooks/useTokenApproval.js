import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { ERC20_ABI } from '../constants/abis'

const MAX_UINT256 = 2n ** 256n - 1n

/**
 * Returns approval status and helpers for approving a token spend.
 * Supports both exact amount and max approval.
 */
export function useTokenApproval({
  token,
  owner,
  spender,
  amount,
  chainId,
}) {
  const isNative = !token || token.isNative || token.address === 'NATIVE'

  // Read current allowance
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: token?.address,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [owner, spender],
    chainId,
    query: {
      enabled: !!owner && !!spender && !!token?.address && !isNative,
      staleTime: 10_000,
    },
  })

  // Write: approve
  const { writeContract, data: approveTxHash, isPending: isApproving } = useWriteContract()

  const { isLoading: isWaitingForApproval, isSuccess: isApproved } = useWaitForTransactionReceipt({
    hash: approveTxHash,
    chainId,
    query: { enabled: !!approveTxHash },
  })

  const needsApproval =
    !isNative &&
    !!allowance &&
    !!amount &&
    allowance < BigInt(amount)

  function approve(maxApproval = true) {
    if (!token?.address || !spender) return
    writeContract({
      address: token.address,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [spender, maxApproval ? MAX_UINT256 : BigInt(amount)],
      chainId,
    })
  }

  return {
    allowance,
    needsApproval,
    approve,
    isApproving: isApproving || isWaitingForApproval,
    isApproved,
    approveTxHash,
    refetchAllowance,
  }
}
