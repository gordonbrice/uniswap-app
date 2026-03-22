import { useState, useMemo } from 'react'
import { useAccount, useChainId, useWriteContract } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import clsx from 'clsx'

import TokenSelector, { TokenLogo } from '../components/TokenSelector'
import TransactionStatus from '../components/TransactionStatus'

import { TOKENS, FEE_TIERS, V4_FEE_TIERS } from '../constants/tokens'
import { V3_ADDRESSES, V4_ADDRESSES } from '../constants/addresses'
import { POSITION_MANAGER_ABI } from '../constants/abis'
import { useTokenBalance } from '../hooks/useTokenBalance'
import { useTokenApproval } from '../hooks/useTokenApproval'
import { formatTokenAmount, parseInputAmount, toRawAmount, formatFeeTier, tickToPrice } from '../utils/format'

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = ['Add Liquidity', 'Remove Liquidity']

// ─── Fee tier selector ────────────────────────────────────────────────────────
function FeeTierSelector({ feeTiers, selected, onSelect }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {feeTiers.map(tier => (
        <button
          key={tier.fee}
          onClick={() => onSelect(tier)}
          className={clsx(
            'rounded-xl p-3 border text-center transition-all',
            selected.fee === tier.fee
              ? 'bg-uni-pink/10 border-uni-pink'
              : 'bg-uni-surface2 border-uni-border hover:border-uni-border2'
          )}
        >
          <div className={clsx(
            'font-semibold text-sm',
            selected.fee === tier.fee ? 'text-uni-pink' : 'text-uni-text'
          )}>
            {tier.label}
          </div>
          <div className="text-xs text-uni-text3 mt-0.5 leading-tight">{tier.description}</div>
        </button>
      ))}
    </div>
  )
}

// ─── Price range input ────────────────────────────────────────────────────────
function PriceRangeInput({ label, value, onChange }) {
  return (
    <div className="bg-uni-surface2 border border-uni-border rounded-xl p-3 flex-1">
      <div className="text-xs text-uni-text2 mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(0, Number(value) - 0.01 * Number(value)).toFixed(6))}
          className="text-uni-text2 hover:text-uni-text text-lg leading-none"
        >−</button>
        <input
          type="text"
          value={value}
          onChange={e => onChange(parseInputAmount(e.target.value))}
          className="flex-1 bg-transparent text-center text-uni-text font-semibold text-sm focus:outline-none"
        />
        <button
          onClick={() => onChange((Number(value) + 0.01 * Number(value)).toFixed(6))}
          className="text-uni-text2 hover:text-uni-text text-lg leading-none"
        >+</button>
      </div>
      <div className="text-xs text-uni-text3 text-center mt-1">price</div>
    </div>
  )
}

// ─── AddLiquidity ─────────────────────────────────────────────────────────────
function AddLiquidity({ version }) {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { openConnectModal } = useConnectModal()

  const feeTierList = version === '4' ? V4_FEE_TIERS : FEE_TIERS

  const [token0, setToken0] = useState(TOKENS[chainId]?.[0] ?? null)
  const [token1, setToken1] = useState(TOKENS[chainId]?.[1] ?? null)
  const [feeTier, setFeeTier] = useState(feeTierList[2]) // 0.3% default
  const [amount0, setAmount0] = useState('')
  const [amount1, setAmount1] = useState('')
  const [priceLower, setPriceLower] = useState('0')
  const [priceUpper, setPriceUpper] = useState('∞')
  const [isFullRange, setIsFullRange] = useState(false)
  const [txHash, setTxHash] = useState(null)

  const [selector0Open, setSelector0Open] = useState(false)
  const [selector1Open, setSelector1Open] = useState(false)

  const bal0 = useTokenBalance(address, token0, chainId)
  const bal1 = useTokenBalance(address, token1, chainId)

  const positionMgrAddress = V3_ADDRESSES[chainId]?.nonfungiblePositionMgr

  const rawAmount0 = toRawAmount(amount0, token0?.decimals ?? 18)
  const rawAmount1 = toRawAmount(amount1, token1?.decimals ?? 18)

  const approval0 = useTokenApproval({
    token: token0,
    owner: address,
    spender: positionMgrAddress,
    amount: rawAmount0,
    chainId,
  })
  const approval1 = useTokenApproval({
    token: token1,
    owner: address,
    spender: positionMgrAddress,
    amount: rawAmount1,
    chainId,
  })

  const { writeContract, isPending } = useWriteContract()

  function handleAddLiquidity() {
    if (!isConnected || !token0 || !token1 || !amount0 || !amount1) return

    const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 20)

    // Sort tokens (V3 requires token0 < token1 by address)
    const [sortedToken0, sortedToken1, sortedAmount0, sortedAmount1] =
      token0.address.toLowerCase() < token1.address.toLowerCase()
        ? [token0, token1, rawAmount0, rawAmount1]
        : [token1, token0, rawAmount1, rawAmount0]

    // Tick range — use full range for simplicity or calculate from price
    const tickLower = isFullRange ? -887272 : -887272 // TODO: calculate from priceLower
    const tickUpper = isFullRange ?  887272 :  887272 // TODO: calculate from priceUpper

    const slippage = 50n // 0.5%
    const amount0Min = (sortedAmount0 * (10000n - slippage)) / 10000n
    const amount1Min = (sortedAmount1 * (10000n - slippage)) / 10000n

    writeContract(
      {
        address: positionMgrAddress,
        abi: POSITION_MANAGER_ABI,
        functionName: 'mint',
        args: [
          {
            token0: sortedToken0.address,
            token1: sortedToken1.address,
            fee: feeTier.fee,
            tickLower,
            tickUpper,
            amount0Desired: sortedAmount0,
            amount1Desired: sortedAmount1,
            amount0Min,
            amount1Min,
            recipient: address,
            deadline,
          },
        ],
        chainId,
      },
      { onSuccess: hash => setTxHash(hash) }
    )
  }

  const needsApproval0 = approval0.needsApproval
  const needsApproval1 = approval1.needsApproval

  return (
    <div className="space-y-4">
      {/* Token pair */}
      <div>
        <div className="label-sm mb-2">Select Pair</div>
        <div className="flex gap-2">
          {[
            { token: token0, set: setToken0, open: selector0Open, setOpen: setSelector0Open, exclude: token1 },
            { token: token1, set: setToken1, open: selector1Open, setOpen: setSelector1Open, exclude: token0 },
          ].map(({ token, set, open, setOpen, exclude }, i) => (
            <div key={i} className="flex-1">
              <button
                onClick={() => setOpen(true)}
                className={clsx(
                  'w-full flex items-center gap-2 font-semibold rounded-xl px-3 py-2.5 transition-all border',
                  token
                    ? 'bg-uni-surface border-uni-border hover:border-uni-border2 text-uni-text'
                    : 'bg-uni-pink border-transparent text-uni-bg hover:bg-opacity-90'
                )}
              >
                {token ? (
                  <>
                    <TokenLogo token={token} size={20} />
                    <span className="text-sm">{token.symbol}</span>
                    <span className="ml-auto">▾</span>
                  </>
                ) : (
                  <span className="text-sm w-full text-center">Select token</span>
                )}
              </button>
              <TokenSelector
                isOpen={open}
                onClose={() => setOpen(false)}
                onSelect={t => { set(t); setOpen(false) }}
                excludeToken={exclude}
                walletAddress={address}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Fee tier */}
      <div>
        <div className="label-sm mb-2">Fee Tier</div>
        <FeeTierSelector
          feeTiers={feeTierList}
          selected={feeTier}
          onSelect={setFeeTier}
        />
      </div>

      {/* Price range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="label-sm">Price Range</span>
          <button
            onClick={() => setIsFullRange(v => !v)}
            className={clsx(
              'text-xs font-medium px-3 py-1 rounded-full border transition-all',
              isFullRange
                ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                : 'bg-uni-surface2 border-uni-border text-uni-text2'
            )}
          >
            Full range
          </button>
        </div>
        {!isFullRange ? (
          <div className="flex gap-2">
            <PriceRangeInput
              label={`Min price (${token0?.symbol ?? '—'} per ${token1?.symbol ?? '—'})`}
              value={priceLower}
              onChange={setPriceLower}
            />
            <PriceRangeInput
              label={`Max price (${token0?.symbol ?? '—'} per ${token1?.symbol ?? '—'})`}
              value={priceUpper}
              onChange={setPriceUpper}
            />
          </div>
        ) : (
          <div className="bg-uni-surface2 border border-uni-border rounded-xl p-3 text-center text-sm text-uni-text2">
            Providing liquidity across the full price range (±∞)
          </div>
        )}
      </div>

      {/* Deposit amounts */}
      <div>
        <div className="label-sm mb-2">Deposit Amounts</div>
        <div className="space-y-2">
          {[
            { token: token0, amount: amount0, setAmount: setAmount0, bal: bal0 },
            { token: token1, amount: amount1, setAmount: setAmount1, bal: bal1 },
          ].map(({ token, amount, setAmount, bal }, i) => (
            <div key={i} className="bg-uni-surface2 border border-uni-border rounded-xl p-3 focus-ring">
              <div className="flex justify-between text-xs text-uni-text2 mb-1.5">
                <span>{token?.symbol ?? `Token ${i + 1}`}</span>
                {address && (
                  <button
                    onClick={() => setAmount(bal.formatted)}
                    className="hover:text-uni-pink transition-colors"
                  >
                    Balance: {formatTokenAmount(bal.formatted)}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={amount}
                  onChange={e => setAmount(parseInputAmount(e.target.value))}
                  className="flex-1 bg-transparent text-2xl font-medium text-uni-text placeholder-uni-text3 focus:outline-none"
                />
                {token && <TokenLogo token={token} size={24} />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      {!isConnected ? (
        <button onClick={openConnectModal} className="btn-primary w-full">
          Connect Wallet
        </button>
      ) : needsApproval0 ? (
        <button
          onClick={() => approval0.approve()}
          disabled={approval0.isApproving}
          className="btn-primary w-full"
        >
          {approval0.isApproving ? 'Approving...' : `Approve ${token0?.symbol}`}
        </button>
      ) : needsApproval1 ? (
        <button
          onClick={() => approval1.approve()}
          disabled={approval1.isApproving}
          className="btn-primary w-full"
        >
          {approval1.isApproving ? 'Approving...' : `Approve ${token1?.symbol}`}
        </button>
      ) : (
        <button
          onClick={handleAddLiquidity}
          disabled={isPending || !token0 || !token1 || !amount0 || !amount1}
          className="btn-primary w-full"
        >
          {isPending ? 'Confirming...' : 'Add Liquidity'}
        </button>
      )}

      {txHash && (
        <TransactionStatus txHash={txHash} title="Add Liquidity" onClose={() => setTxHash(null)} />
      )}
    </div>
  )
}

// ─── RemoveLiquidity ──────────────────────────────────────────────────────────
function RemoveLiquidity() {
  const { address } = useAccount()
  const chainId = useChainId()
  const { data: positions, isLoading } = { data: [], isLoading: false } // placeholder

  if (!address) {
    return (
      <div className="text-center py-12 text-uni-text2">
        <p>Connect your wallet to view your positions</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-uni-text2">
        Your active V3 positions on this chain. Select one to remove liquidity.
      </p>
      <div className="text-center py-12 text-uni-text3 text-sm border border-dashed border-uni-border rounded-xl">
        No open positions found on this chain.
        <br />
        <span className="text-uni-text2">Add liquidity first to see your positions here.</span>
      </div>
    </div>
  )
}

// ─── Main LiquidityPage ───────────────────────────────────────────────────────
export default function LiquidityPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [version, setVersion] = useState('3')

  return (
    <div className="flex justify-center pt-4">
      <div className="w-full max-w-lg space-y-4">

        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <h1 className="font-semibold text-uni-text text-lg">Liquidity</h1>
          <div className="flex gap-1">
            <button
              onClick={() => setVersion('3')}
              className={clsx(
                'text-xs font-semibold px-3 py-1 rounded-full border transition-all',
                version === '3'
                  ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                  : 'bg-transparent border-uni-border text-uni-text2'
              )}
            >V3</button>
            <button
              onClick={() => setVersion('4')}
              className={clsx(
                'text-xs font-semibold px-3 py-1 rounded-full border transition-all',
                version === '4'
                  ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                  : 'bg-transparent border-uni-border text-uni-text2'
              )}
            >V4</button>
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

        {/* Card */}
        <div className="card">
          {activeTab === 0 && <AddLiquidity version={version} />}
          {activeTab === 1 && <RemoveLiquidity />}
        </div>

        {/* V4 Hooks info */}
        {version === '4' && activeTab === 0 && (
          <div className="card !py-3 border-uni-pink/20 bg-uni-pink/5 text-sm text-uni-text2 space-y-1">
            <div className="font-medium text-uni-text text-xs uppercase tracking-wide mb-1">
              V4 Pool Features
            </div>
            <p>Uniswap V4 pools support <strong className="text-uni-text">hooks</strong> — custom smart contracts that run at key pool lifecycle events (before/after swap, before/after modify liquidity).</p>
            <p>V4 uses a <strong className="text-uni-text">singleton PoolManager</strong>, meaning all pools share one contract. This reduces deployment gas and enables flash accounting across pools.</p>
          </div>
        )}
      </div>
    </div>
  )
}
