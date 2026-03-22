import { useState } from 'react'
import clsx from 'clsx'

const PRESET_SLIPPAGES = [0.1, 0.5, 1.0]

export default function SlippageSettings({ slippage, onChange, onClose }) {
  const [customInput, setCustomInput] = useState('')
  const [showCustom, setShowCustom] = useState(false)

  const isHighSlippage = slippage > 2
  const isTooLow = slippage < 0.05

  function handlePreset(value) {
    setShowCustom(false)
    setCustomInput('')
    onChange(value)
  }

  function handleCustom(e) {
    const val = e.target.value.replace(/[^0-9.]/g, '')
    setCustomInput(val)
    const num = parseFloat(val)
    if (!isNaN(num) && num > 0 && num <= 50) {
      onChange(num)
    }
  }

  return (
    <div className="absolute top-full right-0 mt-2 w-80 bg-uni-surface border border-uni-border rounded-xl3 shadow-2xl z-20 p-4 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-uni-text">Transaction Settings</h3>
        {onClose && (
          <button onClick={onClose} className="text-uni-text2 hover:text-uni-text p-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-sm font-medium text-uni-text">Max Slippage</span>
            <div className="group relative">
              <svg className="text-uni-text3 cursor-help" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-56 bg-uni-surface2 border border-uni-border rounded-lg p-2 text-xs text-uni-text2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                The maximum price movement you're willing to accept. A higher tolerance means your trade is more likely to succeed but you may get a worse price.
              </div>
            </div>
          </div>

          <div className="flex gap-2 items-center">
            {PRESET_SLIPPAGES.map(s => (
              <button
                key={s}
                onClick={() => handlePreset(s)}
                className={clsx(
                  'flex-1 py-1.5 rounded-xl text-sm font-medium transition-all border',
                  slippage === s && !showCustom
                    ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                    : 'bg-uni-surface2 border-uni-border text-uni-text2 hover:border-uni-border2'
                )}
              >
                {s}%
              </button>
            ))}
            <button
              onClick={() => setShowCustom(true)}
              className={clsx(
                'flex-1 py-1.5 rounded-xl text-sm font-medium transition-all border',
                showCustom
                  ? 'bg-uni-pink/20 border-uni-pink text-uni-pink'
                  : 'bg-uni-surface2 border-uni-border text-uni-text2 hover:border-uni-border2'
              )}
            >
              Custom
            </button>
          </div>

          {showCustom && (
            <div className="mt-2 relative">
              <input
                type="text"
                placeholder="0.50"
                value={customInput}
                onChange={handleCustom}
                autoFocus
                className="w-full bg-uni-surface2 border border-uni-border focus:border-uni-pink rounded-xl px-3 py-2 text-sm text-uni-text placeholder-uni-text3 focus:outline-none transition-colors pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-uni-text2 text-sm">%</span>
            </div>
          )}

          {isHighSlippage && (
            <p className="mt-2 text-xs text-uni-yellow flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              High slippage — your trade may be frontrun
            </p>
          )}
          {isTooLow && (
            <p className="mt-2 text-xs text-uni-red flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              Very low — transaction may fail
            </p>
          )}
        </div>

        <div className="divider" />

        <div>
          <span className="text-sm text-uni-text2">
            Current: <span className="font-semibold text-uni-text">{slippage}%</span>
          </span>
        </div>
      </div>
    </div>
  )
}
