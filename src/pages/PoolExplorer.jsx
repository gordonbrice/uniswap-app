import { useState } from 'react'
import { useChainId } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'

import { useTopPools } from '../hooks/usePools'
import { formatUSD, formatCompact, formatFeeTier, truncateAddress } from '../utils/format'
import { V3_SUBGRAPH_URLS } from '../constants/addresses'
import { SUPPORTED_CHAINS } from '../config/wagmi'

const SORT_OPTIONS = [
  { key: 'totalValueLockedUSD', label: 'TVL' },
  { key: 'volumeUSD',           label: 'Volume' },
  { key: 'txCount',             label: 'Txns' },
]

function TokenPairBadge({ token0, token1 }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        <TokenIcon symbol={token0?.symbol} />
        <TokenIcon symbol={token1?.symbol} />
      </div>
      <div>
        <span className="font-semibold text-uni-text text-sm">
          {token0?.symbol}/{token1?.symbol}
        </span>
      </div>
    </div>
  )
}

function TokenIcon({ symbol, size = 24 }) {
  const colors = ['#FC72FF', '#4DA1FF', '#40B66B', '#F5A623', '#FF5F52']
  const idx = (symbol?.charCodeAt(0) ?? 0) % colors.length
  return (
    <div
      className="rounded-full border-2 border-uni-bg flex items-center justify-center text-white font-bold"
      style={{
        width: size, height: size,
        backgroundColor: colors[idx],
        fontSize: size * 0.35,
        minWidth: size,
      }}
    >
      {symbol?.slice(0, 2) ?? '?'}
    </div>
  )
}

function PoolRow({ pool, rank }) {
  const navigate = useNavigate()

  // 7-day volume sparkline
  const dailyData = pool.poolDayData ?? []
  const weeklyVolume = dailyData.reduce((acc, d) => acc + Number(d.volumeUSD ?? 0), 0)
  const apyEstimate =
    pool.totalValueLockedUSD > 0
      ? ((Number(pool.feesUSD ?? 0) * 365) / Number(pool.totalValueLockedUSD)) * 100
      : 0

  return (
    <tr
      className="border-t border-uni-border hover:bg-uni-surface2 cursor-pointer transition-colors"
      onClick={() => navigate(`/pools/${pool.id}`)}
    >
      <td className="px-4 py-3 text-uni-text3 text-sm w-12">{rank}</td>
      <td className="px-4 py-3">
        <TokenPairBadge token0={pool.token0} token1={pool.token1} />
      </td>
      <td className="px-4 py-3">
        <span className="tag">{formatFeeTier(Number(pool.feeTier))}</span>
      </td>
      <td className="px-4 py-3 text-right text-sm text-uni-text font-medium">
        {formatUSD(pool.totalValueLockedUSD, true)}
      </td>
      <td className="px-4 py-3 text-right text-sm text-uni-text">
        {formatUSD(weeklyVolume, true)}
      </td>
      <td className="px-4 py-3 text-right text-sm text-uni-green font-medium">
        {apyEstimate.toFixed(2)}%
      </td>
      <td className="px-4 py-3 text-right text-xs font-mono text-uni-text3">
        {truncateAddress(pool.id, 6, 4)}
      </td>
    </tr>
  )
}

function PoolRowSkeleton() {
  return (
    <tr className="border-t border-uni-border">
      {[1, 2, 3, 4, 5, 6, 7].map(i => (
        <td key={i} className="px-4 py-3">
          <div className="shimmer h-4 rounded w-full" />
        </td>
      ))}
    </tr>
  )
}

export default function PoolExplorer() {
  const chainId = useChainId()
  const [sortBy, setSortBy] = useState('totalValueLockedUSD')
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')

  const pageSize = 20
  const { data: pools, isLoading, isError } = useTopPools({
    chainId,
    first: pageSize,
    skip: page * pageSize,
    orderBy: sortBy,
  })

  const chainName = SUPPORTED_CHAINS.find(c => c.id === chainId)?.name ?? 'Unknown'
  const hasSubgraph = !!V3_SUBGRAPH_URLS[chainId]

  const filteredPools = (pools ?? []).filter(pool => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      pool.token0?.symbol?.toLowerCase().includes(q) ||
      pool.token1?.symbol?.toLowerCase().includes(q) ||
      pool.id?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-semibold text-uni-text text-xl">Pool Explorer</h1>
          <p className="text-sm text-uni-text2 mt-0.5">Top V3 pools on {chainName}</p>
        </div>

        {/* Search */}
        <div className="relative w-64">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-uni-text3"
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search tokens or address"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-uni-surface border border-uni-border rounded-xl pl-9 pr-4 py-2 text-sm
                       text-uni-text placeholder-uni-text3 focus:outline-none focus:border-uni-pink transition-colors"
          />
        </div>
      </div>

      {/* Subgraph unavailable notice */}
      {!hasSubgraph && (
        <div className="card border-uni-yellow/30 bg-uni-yellow/5 text-sm text-uni-yellow flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Subgraph data not yet available for {chainName}. Switch to Ethereum, Base, Arbitrum, or Optimism.
        </div>
      )}

      {/* Stats cards */}
      {pools && pools.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: 'Total TVL',
              value: formatUSD(
                pools.reduce((acc, p) => acc + Number(p.totalValueLockedUSD ?? 0), 0),
                true
              ),
            },
            {
              label: '24h Volume',
              value: formatUSD(
                pools.reduce((acc, p) =>
                  acc + Number(p.poolDayData?.[0]?.volumeUSD ?? 0), 0),
                true
              ),
            },
            {
              label: 'Active Pools',
              value: pools.length.toString(),
            },
          ].map(({ label, value }) => (
            <div key={label} className="card">
              <div className="text-xs text-uni-text2 mb-1">{label}</div>
              <div className="text-xl font-semibold text-uni-text">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Sort tabs */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-uni-text2">Sort by:</span>
        {SORT_OPTIONS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => { setSortBy(key); setPage(0) }}
            className={clsx(
              'text-xs font-medium px-3 py-1 rounded-full border transition-all',
              sortBy === key
                ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                : 'bg-uni-surface border-uni-border text-uni-text2 hover:border-uni-border2'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card !p-0 overflow-hidden overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs text-uni-text2 uppercase tracking-wide">
              {[
                { key: null,                    label: '#',       align: '' },
                { key: null,                    label: 'Pool',    align: '' },
                { key: null,                    label: 'Fee',     align: '' },
                { key: 'totalValueLockedUSD',   label: 'TVL',     align: 'text-right' },
                { key: 'volumeUSD',             label: '7d Vol',  align: 'text-right' },
                { key: null,                    label: 'APY Est', align: 'text-right' },
                { key: null,                    label: 'Address', align: 'text-right' },
              ].map(({ label, align }, i) => (
                <th key={i} className={`px-4 py-3 font-medium ${align}`}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <PoolRowSkeleton key={i} />)
              : isError
              ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-uni-text2 text-sm">
                    Failed to load pool data. Check your network connection.
                  </td>
                </tr>
              )
              : filteredPools.length === 0
              ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-uni-text2 text-sm">
                    {search ? `No pools matching "${search}"` : 'No pools found'}
                  </td>
                </tr>
              )
              : filteredPools.map((pool, i) => (
                <PoolRow key={pool.id} pool={pool} rank={page * pageSize + i + 1} />
              ))}
          </tbody>
        </table>

        {/* Pagination */}
        {!isLoading && filteredPools.length === pageSize && (
          <div className="flex justify-between items-center px-4 py-3 border-t border-uni-border">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn-secondary text-sm py-1.5 disabled:opacity-30"
            >
              ← Previous
            </button>
            <span className="text-xs text-uni-text2">Page {page + 1}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              className="btn-secondary text-sm py-1.5"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
