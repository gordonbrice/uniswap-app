import { useQuery } from '@tanstack/react-query'
import { V3_SUBGRAPH_URLS } from '../constants/addresses'

const POOLS_QUERY = `
  query TopPools($first: Int!, $skip: Int!, $orderBy: String!) {
    pools(
      first: $first
      skip: $skip
      orderBy: $orderBy
      orderDirection: desc
      where: { liquidity_gt: "0" }
    ) {
      id
      token0 {
        id
        symbol
        name
        decimals
      }
      token1 {
        id
        symbol
        name
        decimals
      }
      feeTier
      liquidity
      sqrtPrice
      tick
      token0Price
      token1Price
      volumeUSD
      totalValueLockedUSD
      txCount
      feesUSD
      poolDayData(first: 7, orderBy: date, orderDirection: desc) {
        date
        volumeUSD
        tvlUSD
        feesUSD
      }
    }
  }
`

const POOL_BY_TOKENS_QUERY = `
  query PoolByTokens($token0: String!, $token1: String!) {
    pools(
      where: {
        or: [
          { token0: $token0, token1: $token1 },
          { token0: $token1, token1: $token0 }
        ]
        liquidity_gt: "0"
      }
      orderBy: totalValueLockedUSD
      orderDirection: desc
      first: 10
    ) {
      id
      feeTier
      liquidity
      token0Price
      token1Price
      sqrtPrice
      tick
      totalValueLockedUSD
      volumeUSD
      token0 { id symbol decimals }
      token1 { id symbol decimals }
    }
  }
`

/**
 * Fetch top V3 pools from The Graph subgraph for a given chain.
 */
export function useTopPools({
  chainId,
  first = 20,
  skip = 0,
  orderBy = 'totalValueLockedUSD',
}) {
  const subgraphUrl = V3_SUBGRAPH_URLS[chainId]

  return useQuery({
    queryKey: ['top-pools', chainId, first, skip, orderBy],
    queryFn: async () => {
      if (!subgraphUrl) return []
      const response = await fetch(subgraphUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: POOLS_QUERY,
          variables: { first, skip, orderBy },
        }),
      })
      if (!response.ok) throw new Error('Subgraph fetch failed')
      const { data, errors } = await response.json()
      if (errors) throw new Error(errors[0]?.message)
      return data?.pools ?? []
    },
    enabled: !!chainId && !!subgraphUrl,
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}

/**
 * Search pools by token addresses from the subgraph.
 */
export function usePoolsByTokens({ chainId, token0Address, token1Address }) {
  const subgraphUrl = V3_SUBGRAPH_URLS[chainId]

  return useQuery({
    queryKey: ['pools-by-tokens', chainId, token0Address, token1Address],
    queryFn: async () => {
      if (!subgraphUrl) return []
      const response = await fetch(subgraphUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: POOL_BY_TOKENS_QUERY,
          variables: {
            token0: token0Address?.toLowerCase(),
            token1: token1Address?.toLowerCase(),
          },
        }),
      })
      if (!response.ok) throw new Error('Subgraph fetch failed')
      const { data, errors } = await response.json()
      if (errors) throw new Error(errors[0]?.message)
      return data?.pools ?? []
    },
    enabled: !!chainId && !!subgraphUrl && !!token0Address && !!token1Address,
    staleTime: 20_000,
  })
}
