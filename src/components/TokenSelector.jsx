import { useState, useMemo } from 'react'
import { useChainId } from 'wagmi'
import { TOKENS, NATIVE_ETH } from '../constants/tokens'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { truncateAddress, formatTokenAmount } from '../utils/format'

function TokenRow({ token, onSelect, address, chainId }) {
  const { formatted, isLoading } = useTokenBalance(address, token, chainId)

  return (
    <button
      onClick={() => onSelect(token)}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-uni-surface2 rounded-xl transition-colors text-left group"
    >
      <TokenLogo token={token} size={36} />
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-uni-text text-sm">{token.symbol}</div>
        <div className="text-xs text-uni-text2 truncate">{token.name}</div>
      </div>
      <div className="text-right shrink-0">
        {isLoading ? (
          <div className="shimmer w-12 h-4 rounded" />
        ) : (
          <div className="text-sm text-uni-text2 group-hover:text-uni-text transition-colors">
            {formatTokenAmount(formatted)}
          </div>
        )}
      </div>
    </button>
  )
}

export function TokenLogo({ token, size = 32 }) {
  const [error, setError] = useState(false)

  if (!error && token?.logoURI) {
    return (
      <img
        src={token.logoURI}
        alt={token.symbol}
        width={size}
        height={size}
        className="rounded-full object-cover shrink-0"
        style={{ width: size, height: size }}
        onError={() => setError(true)}
      />
    )
  }

  // Fallback: coloured circle with initials
  const colors = ['#FC72FF', '#4DA1FF', '#40B66B', '#F5A623', '#FF5F52']
  const colorIndex = (token?.symbol?.charCodeAt(0) ?? 0) % colors.length
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: colors[colorIndex],
        fontSize: size * 0.35,
      }}
    >
      {token?.symbol?.slice(0, 2) ?? '?'}
    </div>
  )
}

/**
 * Dropdown / modal for picking a token.
 * Props:
 *   isOpen, onClose, onSelect, excludeToken, walletAddress
 */
export default function TokenSelector({ isOpen, onClose, onSelect, excludeToken, walletAddress }) {
  const chainId = useChainId()
  const [search, setSearch] = useState('')

  const chainTokens = useMemo(() => {
    const list = [
      { ...NATIVE_ETH, chainId },
      ...(TOKENS[chainId] ?? []),
    ]
    return list.filter(t => t.address !== excludeToken?.address)
  }, [chainId, excludeToken])

  const filtered = useMemo(() => {
    if (!search) return chainTokens
    const q = search.toLowerCase()
    return chainTokens.filter(
      t =>
        t.symbol.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.address.toLowerCase() === q
    )
  }, [chainTokens, search])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative w-full max-w-sm bg-uni-surface border border-uni-border rounded-xl3 shadow-2xl animate-slide-up overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 className="font-semibold text-uni-text text-lg">Select a token</h2>
          <button
            onClick={onClose}
            className="text-uni-text2 hover:text-uni-text transition-colors p-1 rounded-lg hover:bg-uni-surface2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-uni-text3"
              width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search name or paste address"
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
              className="w-full bg-uni-surface2 border border-uni-border rounded-xl pl-9 pr-4 py-2.5
                         text-sm text-uni-text placeholder-uni-text3 focus:outline-none
                         focus:border-uni-pink transition-colors"
            />
          </div>
        </div>

        {/* Common tokens quick-select */}
        <div className="px-4 pb-3 flex gap-2 flex-wrap">
          {chainTokens.slice(0, 4).map(token => (
            <button
              key={token.address}
              onClick={() => { onSelect(token); onClose() }}
              className="flex items-center gap-1.5 bg-uni-surface2 hover:bg-uni-border border border-uni-border
                         rounded-full px-3 py-1 text-sm font-medium text-uni-text transition-colors"
            >
              <TokenLogo token={token} size={16} />
              {token.symbol}
            </button>
          ))}
        </div>

        <div className="divider mx-4" />

        {/* Token list */}
        <div className="overflow-y-auto max-h-72 px-2 pb-4">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-uni-text2 text-sm">
              No tokens found
            </div>
          ) : (
            filtered.map(token => (
              <TokenRow
                key={token.address}
                token={token}
                address={walletAddress}
                chainId={chainId}
                onSelect={t => { onSelect(t); onClose() }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
