// ─── Number & address formatting utilities ───────────────────────────────────

/**
 * Truncate an Ethereum address for display: 0x1234...5678
 */
export function truncateAddress(address, start = 6, end = 4) {
  if (!address) return ''
  return `${address.slice(0, start)}...${address.slice(-end)}`
}

/**
 * Format a token amount with a given number of decimal places
 */
export function formatTokenAmount(amount, decimals = 4, options = {}) {
  if (amount == null || amount === '') return '—'
  const num = typeof amount === 'bigint'
    ? Number(amount) / 1e18
    : Number(amount)
  if (isNaN(num)) return '—'
  if (num === 0) return '0'
  if (Math.abs(num) < 0.0001 && num !== 0) return num.toExponential(2)

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
    ...options,
  }).format(num)
}

/**
 * Format a USD value
 */
export function formatUSD(amount, compact = false) {
  if (amount == null) return '—'
  const num = Number(amount)
  if (isNaN(num)) return '—'
  if (compact && Math.abs(num) >= 1e6) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(num)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

/**
 * Format a large number compactly (e.g. 1.2M, 45.6K)
 */
export function formatCompact(num) {
  if (num == null) return '—'
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(Number(num))
}

/**
 * Format a percentage
 */
export function formatPercent(value, decimals = 2) {
  if (value == null) return '—'
  const num = Number(value)
  if (isNaN(num)) return '—'
  return `${num >= 0 ? '+' : ''}${num.toFixed(decimals)}%`
}

/**
 * Convert raw BigInt token amount to human-readable float
 */
export function fromRawAmount(rawAmount, decimals) {
  if (!rawAmount) return 0
  return Number(BigInt(rawAmount)) / 10 ** decimals
}

/**
 * Convert human-readable float to raw BigInt token amount
 */
export function toRawAmount(amount, decimals) {
  if (!amount || isNaN(Number(amount))) return 0n
  return BigInt(Math.floor(Number(amount) * 10 ** decimals))
}

/**
 * Format a fee tier number as a percentage string
 */
export function formatFeeTier(fee) {
  return `${(fee / 10000).toFixed(2)}%`
}

/**
 * Calculate price impact color
 */
export function priceImpactColor(impact) {
  const pct = Math.abs(Number(impact))
  if (pct < 0.5) return 'text-uni-green'
  if (pct < 2)   return 'text-uni-yellow'
  return 'text-uni-red'
}

/**
 * Format a tick to a price
 */
export function tickToPrice(tick) {
  return Math.pow(1.0001, tick)
}

/**
 * Parse a user-typed amount string safely
 */
export function parseInputAmount(str) {
  const cleaned = str.replace(/[^0-9.]/g, '')
  // Only allow one decimal point
  const parts = cleaned.split('.')
  if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('')
  return cleaned
}

/**
 * Format a block timestamp (seconds) to a human-readable date
 */
export function formatTimestamp(ts) {
  if (!ts) return '—'
  return new Date(Number(ts) * 1000).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}
