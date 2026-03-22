import { useReadContracts, useChainId } from 'wagmi'
import { useQuery } from '@tanstack/react-query'
import { V3_ADDRESSES, V3_SUBGRAPH_URLS } from '../constants/addresses'
import { POSITION_MANAGER_ABI } from '../constants/abis'

const POSITIONS_QUERY = `
  query UserPositions($owner: String!) {
    positions(
      where: { owner: $owner, liquidity_gt: "0" }
      orderBy: id
      orderDirection: desc
      first: 100
    ) {
      id
      owner
      liquidity
      depositedToken0
      depositedToken1
      withdrawnToken0
      withdrawnToken1
      collectedFeesToken0
      collectedFeesToken1
      tickLower { tickIdx price0 price1 }
      tickUpper { tickIdx price0 price1 }
      pool {
        id
        feeTier
        token0Price
        token1Price
        totalValueLockedUSD
        token0 { id symbol name decimals }
        token1 { id symbol name decimals }
      }
    }
  }
`

/**
 * Fetch all V3 positions for an owner via the subgraph.
 */
export function useV3PositionsSubgraph({ owner, chainId }) {
  const subgraphUrl = V3_SUBGRAPH_URLS[chainId]

  return useQuery({
    queryKey: ['v3-positions-subgraph', owner, chainId],
    queryFn: async () => {
      if (!subgraphUrl || !owner) return []
      const response = await fetch(subgraphUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: POSITIONS_QUERY,
          variables: { owner: owner.toLowerCase() },
        }),
      })
      if (!response.ok) throw new Error('Subgraph fetch failed')
      const { data, errors } = await response.json()
      if (errors) throw new Error(errors[0]?.message)
      return data?.positions ?? []
    },
    enabled: !!owner && !!chainId && !!subgraphUrl,
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}

/**
 * Fetch V3 position NFT IDs for an owner directly from the contract
 * (fallback when subgraph is unavailable).
 */
export function useV3PositionIds({ owner, chainId }) {
  const positionMgrAddress = V3_ADDRESSES[chainId]?.nonfungiblePositionMgr

  // First get the count
  const { data: balance } = useReadContracts({
    contracts: [
      {
        address: positionMgrAddress,
        abi: POSITION_MANAGER_ABI,
        functionName: 'balanceOf',
        args: [owner],
        chainId,
      },
    ],
    query: { enabled: !!owner && !!positionMgrAddress },
  })

  const count = Number(balance?.[0]?.result ?? 0)

  // Fetch each tokenId
  const tokenIdContracts = Array.from({ length: count }, (_, i) => ({
    address: positionMgrAddress,
    abi: POSITION_MANAGER_ABI,
    functionName: 'tokenOfOwnerByIndex',
    args: [owner, i],
    chainId,
  }))

  const { data: tokenIds } = useReadContracts({
    contracts: tokenIdContracts,
    query: { enabled: count > 0 },
  })

  return (tokenIds ?? []).map(r => r.result).filter(Boolean)
}
