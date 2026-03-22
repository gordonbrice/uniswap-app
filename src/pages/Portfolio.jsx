import { useState } from 'react'
import { useAccount, useChainId } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import clsx from 'clsx'

import { TokenLogo } from '../components/TokenSelector'
import { useV3PositionsSubgraph } from '../hooks/usePositions'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { TOKENS, NATIVE_ETH } from '../constants/tokens'
import { formatUSD, formatTokenAmount, formatFeeTier, formatPercent } from '../utils/format'
import { V3_SUBGRAPH_URLS } from '../constants/addresses'

// ─── Token balance row ────────────────────────────────────────────────────────
function TokenBalanceRow({ token, address, chainId }) {
  const { formatted, isLoading } = useTokenBalance(address, token, chainId)
  const amount = Number(formatted)
  if (!isLoading && amount === 0) return null

  return (
    <div className="flex items-center gap-3 py-3 border-b border-uni-border last:border-0">
      <TokenLogo token={token} size={36} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-uni-text text-sm">{token.symbol}</div>
        <div className="text-xs text-uni-text2">{token.name}</div>
      </div>
      <div className="text-right">
        {isLoading ? (
          <div className="shimmer h-4 w-16 rounded" />
        ) : (
          <>
            <div className="font-semibold text-uni-text text-sm">{formatTokenAmount(formatted, 4)}</div>
            <div className="text-xs text-uni-text2">—</div>
          </>
        )}
      </div>
    </div>
  )
}

// ─── Position card ────────────────────────────────────────────────────────────
function PositionCard({ position }) {
  const [expanded, setExpanded] = useState(false)
  const pool = position.pool
  const token0 = pool?.token0
  const token1 = pool?.token1

  const inRange =
    pool?.tick >= position.tickLower?.tickIdx &&
    pool?.tick <= position.tickUpper?.tickIdx

  const depositedUSD =
    (Number(position.depositedToken0) * Number(pool?.token1Price ?? 0) +
      Number(position.depositedToken1)) * 1

  const feeAPY = pool?.totalValueLockedUSD > 0
    ? ((Number(position.collectedFeesToken0) + Number(position.collectedFeesToken1)) * 365 /
      Math.max(depositedUSD, 1)) * 100
    : 0

  return (
    <div className="card !p-0 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center gap-3 p-4 hover:bg-uni-surface2 transition-colors text-left"
      >
        {/* Token pair icons */}
        <div className="flex -space-x-2">
          <div className="w-9 h-9 rounded-full bg-uni-surface border-2 border-uni-bg flex items-center justify-center text-xs font-bold text-uni-text">
            {token0?.symbol?.slice(0, 2)}
          </div>
          <div className="w-9 h-9 rounded-full bg-uni-surface2 border-2 border-uni-bg flex items-center justify-center text-xs font-bold text-uni-text">
            {token1?.symbol?.slice(0, 2)}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-uni-text">
              {token0?.symbol}/{token1?.symbol}
            </span>
            <span className="tag">{formatFeeTier(Number(pool?.feeTier))}</span>
            <span className={clsx(
              'text-xs font-medium px-2 py-0.5 rounded-full',
              inRange ? 'bg-uni-green/20 text-uni-green' : 'bg-uni-red/20 text-uni-red'
            )}>
              {inRange ? '● In range' : '○ Out of range'}
            </span>
          </div>
          <div className="text-xs text-uni-text2 mt-0.5">
            #{position.id} · V3
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-semibold text-uni-text text-sm">
            {formatUSD(depositedUSD)}
          </div>
          <div className="text-xs text-uni-green">
            ~{feeAPY.toFixed(2)}% APY
          </div>
        </div>

        <svg
          className={clsx('text-uni-text2 transition-transform shrink-0', expanded && 'rotate-180')}
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-uni-border p-4 space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-uni-text2 mb-1">Deposited {token0?.symbol}</div>
              <div className="font-semibold text-uni-text">
                {formatTokenAmount(position.depositedToken0, 4)}
              </div>
            </div>
            <div>
              <div className="text-xs text-uni-text2 mb-1">Deposited {token1?.symbol}</div>
              <div className="font-semibold text-uni-text">
                {formatTokenAmount(position.depositedToken1, 4)}
              </div>
            </div>
            <div>
              <div className="text-xs text-uni-text2 mb-1">Collected fees {token0?.symbol}</div>
              <div className="font-semibold text-uni-green">
                {formatTokenAmount(position.collectedFeesToken0, 6)}
              </div>
            </div>
            <div>
              <div className="text-xs text-uni-text2 mb-1">Collected fees {token1?.symbol}</div>
              <div className="font-semibold text-uni-green">
                {formatTokenAmount(position.collectedFeesToken1, 6)}
              </div>
            </div>
          </div>

          {/* Price range */}
          <div>
            <div className="text-xs text-uni-text2 mb-2">Price Range</div>
            <div className="flex gap-2">
              <div className="flex-1 bg-uni-surface2 border border-uni-border rounded-xl p-3 text-center">
                <div className="text-xs text-uni-text3 mb-1">Min price</div>
                <div className="font-semibold text-uni-text text-sm">
                  {Number(position.tickLower?.price0 ?? 0).toFixed(4)}
                </div>
              </div>
              <div className="flex items-center text-uni-text3">↔</div>
              <div className="flex-1 bg-uni-surface2 border border-uni-border rounded-xl p-3 text-center">
                <div className="text-xs text-uni-text3 mb-1">Max price</div>
                <div className="font-semibold text-uni-text text-sm">
                  {Number(position.tickUpper?.price0 ?? 0).toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Remove liquidity link */}
          <div className="flex gap-2">
            <button className="btn-secondary flex-1 text-sm py-2">
              Collect Fees
            </button>
            <button className="btn-secondary flex-1 text-sm py-2 text-uni-red border-uni-red/30 hover:border-uni-red/60">
              Remove Liquidity
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Portfolio page ──────────────────────────────────────────────────────
const TABS = ['Balances', 'Positions']

export default function Portfolio() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { openConnectModal } = useConnectModal()

  const [activeTab, setActiveTab] = useState(0)
  const hasSubgraph = !!V3_SUBGRAPH_URLS[chainId]

  const { data: positions, isLoading: positionsLoading } = useV3PositionsSubgraph({
    owner: address,
    chainId,
  })

  const chainTokens = [
    { ...NATIVE_ETH, chainId },
    ...(TOKENS[chainId] ?? []),
  ]

  if (!isConnected) {
    return (
      <div className="flex justify-center pt-4">
        <div className="w-full max-w-2xl">
          <div className="card py-16 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-uni-surface2 flex items-center justify-center mx-auto">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-uni-text3">
                <path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
                <circle cx="12" cy="12" r="1"/>
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-uni-text">Your Portfolio</h2>
              <p className="text-sm text-uni-text2 mt-1">Connect your wallet to view token balances and LP positions</p>
            </div>
            <button onClick={openConnectModal} className="btn-primary mx-auto px-8">
              Connect Wallet
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-center pt-4">
      <div className="w-full max-w-2xl space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-uni-text text-xl">Portfolio</h1>
          <div className="text-xs font-mono text-uni-text2 bg-uni-surface border border-uni-border rounded-full px-3 py-1">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-uni-surface border border-uni-border rounded-xl2 p-1">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={clsx(
                'flex-1 py-1.5 rounded-xl text-sm font-medium transition-all',
                activeTab === i
                  ? 'bg-uni-surface2 text-uni-text'
                  : 'text-uni-text2 hover:text-uni-text'
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Balances tab */}
        {activeTab === 0 && (
          <div className="card">
            <div className="label-sm mb-4">Token Balances</div>
            <div className="divide-y divide-transparent">
              {chainTokens.map(token => (
                <TokenBalanceRow
                  key={token.address}
                  token={token}
                  address={address}
                  chainId={chainId}
                />
              ))}
            </div>
          </div>
        )}

        {/* Positions tab */}
        {activeTab === 1 && (
          <div className="space-y-3">
            {!hasSubgraph && (
              <div className="card !py-3 border-uni-yellow/30 bg-uni-yellow/5 text-sm text-uni-yellow flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                Subgraph not available on this chain. Switch to Ethereum, Base, Arbitrum or Optimism.
              </div>
            )}

            {positionsLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="card !p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                        <div className="w-9 h-9 rounded-full shimmer" />
                        <div className="w-9 h-9 rounded-full shimmer" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="shimmer h-4 w-32 rounded" />
                        <div className="shimmer h-3 w-20 rounded" />
                      </div>
                      <div className="shimmer h-8 w-16 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!positionsLoading && positions?.length === 0 && (
              <div className="card py-12 text-center text-uni-text2 text-sm border-dashed">
                <p>No open V3 positions found</p>
                <p className="text-uni-text3 mt-1">Add liquidity to create your first position</p>
              </div>
            )}

            {!positionsLoading && positions?.map(pos => (
              <PositionCard key={pos.id} position={pos} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
