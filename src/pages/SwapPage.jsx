import { useState, useCallback } from 'react'
import { useAccount, useChainId, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import clsx from 'clsx'

import TokenSelector, { TokenLogo } from '../components/TokenSelector'
import SlippageSettings from '../components/SlippageSettings'
import TransactionStatus from '../components/TransactionStatus'

import { TOKENS, NATIVE_ETH } from '../constants/tokens'
import { V3_ADDRESSES } from '../constants/addresses'
import { SWAP_ROUTER_02_ABI } from '../constants/abis'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { useV3SwapQuote, useUniswapAPIQuote } from '../hooks/useSwapQuote'
import { useTokenApproval } from '../hooks/useTokenApproval'
import { formatTokenAmount, parseInputAmount, toRawAmount, priceImpactColor } from '../utils/format'

// ─── Version badge ────────────────────────────────────────────────────────────
function VersionBadge({ version, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'text-xs font-semibold px-3 py-1 rounded-full border transition-all',
        active
          ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
          : 'bg-transparent border-uni-border text-uni-text2 hover:border-uni-border2'
      )}
    >
      V{version}
    </button>
  )
}

// ─── Token input box ─────────────────────────────────────────────────────────
function TokenInputBox({
  label,
  token,
  amount,
  onAmountChange,
  onTokenSelect,
  balance,
  isReadOnly = false,
  isLoading = false,
  walletAddress,
}) {
  const [selectorOpen, setSelectorOpen] = useState(false)

  return (
    <div className="bg-uni-surface2 rounded-xl2 p-4 border border-transparent hover:border-uni-border transition-colors focus-within:border-uni-border focus-ring">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-uni-text2">{label}</span>
        {balance != null && walletAddress && (
          <button
            onClick={() => onAmountChange(balance)}
            className="text-xs text-uni-text2 hover:text-uni-pink transition-colors"
          >
            Balance: {formatTokenAmount(balance, 4)}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {isLoading ? (
          <div className="flex-1 shimmer h-9 rounded" />
        ) : (
          <input
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={amount}
            onChange={e => !isReadOnly && onAmountChange?.(parseInputAmount(e.target.value))}
            readOnly={isReadOnly}
            className={clsx(
              'token-input flex-1 min-w-0',
              isReadOnly && 'cursor-default'
            )}
          />
        )}

        {/* Token selector button */}
        <button
          onClick={() => setSelectorOpen(true)}
          className={clsx(
            'flex items-center gap-2 shrink-0 font-semibold rounded-full px-3 py-2 transition-all',
            token
              ? 'bg-uni-surface border border-uni-border hover:border-uni-border2 text-uni-text'
              : 'bg-uni-pink text-uni-bg hover:bg-opacity-90'
          )}
        >
          {token ? (
            <>
              <TokenLogo token={token} size={20} />
              <span className="text-sm">{token.symbol}</span>
              <ChevronDown />
            </>
          ) : (
            <span className="text-sm whitespace-nowrap">Select token</span>
          )}
        </button>
      </div>

      <TokenSelector
        isOpen={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        onSelect={t => { onTokenSelect(t); setSelectorOpen(false) }}
        excludeToken={token}
        walletAddress={walletAddress}
      />
    </div>
  )
}

function ChevronDown() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

// ─── Main SwapPage ────────────────────────────────────────────────────────────
export default function SwapPage() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { openConnectModal } = useConnectModal()

  const [version, setVersion] = useState('3') // '3' or '4'
  const [tokenIn, setTokenIn] = useState(NATIVE_ETH)
  const [tokenOut, setTokenOut] = useState(TOKENS[chainId]?.[1] ?? null) // USDC by default
  const [amountIn, setAmountIn] = useState('')
  const [slippage, setSlippage] = useState(0.5)
  const [showSettings, setShowSettings] = useState(false)
  const [feeTier, setFeeTier] = useState(3000)
  const [txHash, setTxHash] = useState(null)

  const tokenInBalance = useTokenBalance(address, tokenIn, chainId)
  const tokenOutBalance = useTokenBalance(address, tokenOut, chainId)

  // Quote from Uniswap API (preferred route) — V3 + V4
  const apiQuote = useUniswapAPIQuote({
    tokenIn,
    tokenOut,
    amountIn,
    chainId,
    enabled: !!amountIn && Number(amountIn) > 0,
  })

  // Fallback: direct on-chain V3 quoter
  const onChainQuote = useV3SwapQuote({
    tokenIn: tokenIn?.isNative ? null : tokenIn,
    tokenOut: tokenOut?.isNative ? null : tokenOut,
    amountIn,
    feeTier,
    chainId,
    enabled: !!amountIn && Number(amountIn) > 0 && apiQuote.isError,
  })

  // Derive the displayed output amount
  const quoteData = apiQuote.data?.quote
  const amountOut = quoteData?.outputAmount
    ? (Number(quoteData.outputAmount) / 10 ** (tokenOut?.decimals ?? 18)).toFixed(6)
    : onChainQuote.amountOutFormatted ?? ''

  const isQuoteLoading = apiQuote.isLoading || onChainQuote.isLoading
  const hasQuote = !!amountOut && Number(amountOut) > 0

  // Price impact
  const priceImpactPct = quoteData?.priceImpact ?? null

  // Router address for approvals
  const routerAddress = V3_ADDRESSES[chainId]?.swapRouter02

  // Token approval
  const rawAmountIn = toRawAmount(amountIn, tokenIn?.decimals ?? 18)
  const { needsApproval, approve, isApproving } = useTokenApproval({
    token: tokenIn?.isNative ? null : tokenIn,
    owner: address,
    spender: routerAddress,
    amount: rawAmountIn,
    chainId,
  })

  // Swap execution
  const { writeContract, isPending: isSwapPending } = useWriteContract()

  function handleSwap() {
    if (!isConnected) { openConnectModal?.(); return }
    if (!tokenIn || !tokenOut || !amountIn || !routerAddress) return

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 20)
    const slippageBps = Math.floor(slippage * 100)
    const rawOut = toRawAmount(amountOut, tokenOut?.decimals ?? 18)
    const minAmountOut = (rawOut * BigInt(10000 - slippageBps)) / 10000n

    writeContract(
      {
        address: routerAddress,
        abi: SWAP_ROUTER_02_ABI,
        functionName: 'exactInputSingle',
        args: [
          {
            tokenIn: tokenIn.address,
            tokenOut: tokenOut.address,
            fee: feeTier,
            recipient: address,
            amountIn: rawAmountIn,
            amountOutMinimum: minAmountOut,
            sqrtPriceLimitX96: 0n,
          },
        ],
        value: tokenIn.isNative ? rawAmountIn : 0n,
        chainId,
      },
      {
        onSuccess: (hash) => setTxHash(hash),
      }
    )
  }

  function flipTokens() {
    setTokenIn(tokenOut)
    setTokenOut(tokenIn)
    setAmountIn(amountOut)
  }

  const exchangeRate =
    hasQuote && amountIn && Number(amountIn) > 0
      ? (Number(amountOut) / Number(amountIn)).toFixed(6)
      : null

  return (
    <div className="flex justify-center pt-4">
      <div className="w-full max-w-md space-y-3">

        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <h1 className="font-semibold text-uni-text text-lg">Swap</h1>
          <div className="flex items-center gap-2">
            {/* Version selector */}
            <div className="flex gap-1">
              <VersionBadge version="3" active={version === '3'} onClick={() => setVersion('3')} />
              <VersionBadge version="4" active={version === '4'} onClick={() => setVersion('4')} />
            </div>

            {/* Settings */}
            <div className="relative">
              <button
                onClick={() => setShowSettings(v => !v)}
                className={clsx(
                  'p-2 rounded-xl transition-colors',
                  showSettings ? 'bg-uni-surface text-uni-text' : 'text-uni-text2 hover:text-uni-text hover:bg-uni-surface'
                )}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
              </button>
              {showSettings && (
                <SlippageSettings
                  slippage={slippage}
                  onChange={setSlippage}
                  onClose={() => setShowSettings(false)}
                />
              )}
            </div>
          </div>
        </div>

        {/* Swap card */}
        <div className="card !p-2 space-y-1">
          {/* Input token */}
          <TokenInputBox
            label="You pay"
            token={tokenIn}
            amount={amountIn}
            onAmountChange={setAmountIn}
            onTokenSelect={setTokenIn}
            balance={tokenInBalance.formatted}
            walletAddress={address}
          />

          {/* Flip button */}
          <div className="flex justify-center -my-0.5 relative z-10">
            <button
              onClick={flipTokens}
              className="w-9 h-9 bg-uni-surface2 border-2 border-uni-bg rounded-xl flex items-center justify-center
                         hover:bg-uni-border hover:rotate-180 transition-all duration-200 text-uni-text2 hover:text-uni-text"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
          </div>

          {/* Output token */}
          <TokenInputBox
            label="You receive"
            token={tokenOut}
            amount={amountOut}
            onTokenSelect={setTokenOut}
            balance={tokenOutBalance.formatted}
            isReadOnly
            isLoading={isQuoteLoading && !!amountIn && Number(amountIn) > 0}
            walletAddress={address}
          />
        </div>

        {/* Quote details */}
        {hasQuote && (
          <div className="card !py-3 space-y-2 animate-fade-in text-sm">
            <div className="flex justify-between text-uni-text2">
              <span>Rate</span>
              <span className="text-uni-text">
                1 {tokenIn?.symbol} = {exchangeRate} {tokenOut?.symbol}
              </span>
            </div>
            <div className="flex justify-between text-uni-text2">
              <span>Price impact</span>
              <span className={priceImpactPct ? priceImpactColor(priceImpactPct) : 'text-uni-text'}>
                {priceImpactPct != null ? `${Math.abs(Number(priceImpactPct)).toFixed(2)}%` : '< 0.01%'}
              </span>
            </div>
            <div className="flex justify-between text-uni-text2">
              <span>Max slippage</span>
              <span className="text-uni-text">{slippage}%</span>
            </div>
            <div className="flex justify-between text-uni-text2">
              <span>Route</span>
              <span className="text-uni-text text-xs font-mono">
                {quoteData?.route ? 'Via Uniswap API' : `V3 · ${feeTier / 10000}%`}
              </span>
            </div>
          </div>
        )}

        {/* Fee tier selector (V3 only, when no API quote) */}
        {version === '3' && !quoteData && (
          <div className="flex gap-2">
            {[500, 3000, 10000].map(fee => (
              <button
                key={fee}
                onClick={() => setFeeTier(fee)}
                className={clsx(
                  'flex-1 py-1.5 rounded-xl text-xs font-medium border transition-all',
                  feeTier === fee
                    ? 'bg-uni-pink/10 border-uni-pink text-uni-pink'
                    : 'bg-uni-surface border-uni-border text-uni-text2 hover:border-uni-border2'
                )}
              >
                {fee / 10000}%
              </button>
            ))}
          </div>
        )}

        {/* Action button */}
        {!isConnected ? (
          <button onClick={openConnectModal} className="btn-primary w-full text-base">
            Connect Wallet
          </button>
        ) : needsApproval ? (
          <button
            onClick={() => approve(true)}
            disabled={isApproving}
            className="btn-primary w-full text-base"
          >
            {isApproving
              ? <span className="flex items-center justify-center gap-2"><Spinner />Approving {tokenIn?.symbol}...</span>
              : `Approve ${tokenIn?.symbol}`
            }
          </button>
        ) : (
          <button
            onClick={handleSwap}
            disabled={!hasQuote || isSwapPending || isQuoteLoading || !amountIn}
            className="btn-primary w-full text-base"
          >
            {isSwapPending
              ? <span className="flex items-center justify-center gap-2"><Spinner />Confirming in wallet...</span>
              : !amountIn
              ? 'Enter an amount'
              : !tokenOut
              ? 'Select a token'
              : isQuoteLoading
              ? 'Getting best price...'
              : !hasQuote
              ? 'Insufficient liquidity'
              : 'Swap'
            }
          </button>
        )}

        {/* V4 info banner */}
        {version === '4' && (
          <div className="card !py-3 border-uni-blue/30 bg-uni-blue/5 text-sm text-uni-text2">
            <div className="flex items-start gap-2">
              <svg className="text-uni-blue mt-0.5 shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
              </svg>
              <span>
                Uniswap V4 routing is handled automatically via the Uniswap API when available.
                V4 uses a singleton PoolManager and supports hooks for custom pool logic.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tx status modal */}
      {txHash && (
        <TransactionStatus
          txHash={txHash}
          title="Swap"
          onClose={() => setTxHash(null)}
        />
      )}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 11-6.219-8.56" />
    </svg>
  )
}
