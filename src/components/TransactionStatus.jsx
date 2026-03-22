import { useWaitForTransactionReceipt } from 'wagmi'
import { useChainId } from 'wagmi'
import { SUPPORTED_CHAINS } from '../config/wagmi'

function getExplorerUrl(chainId, txHash) {
  const chain = SUPPORTED_CHAINS.find(c => c.id === chainId)
  const explorer = chain?.blockExplorers?.default?.url
  if (!explorer || !txHash) return null
  return `${explorer}/tx/${txHash}`
}

export default function TransactionStatus({ txHash, onClose, title = 'Transaction' }) {
  const chainId = useChainId()
  const { isLoading, isSuccess, isError } = useWaitForTransactionReceipt({
    hash: txHash,
    chainId,
    query: { enabled: !!txHash },
  })
  const explorerUrl = getExplorerUrl(chainId, txHash)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm bg-uni-surface border border-uni-border rounded-xl3 p-6 shadow-2xl animate-slide-up text-center"
        onClick={e => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="mb-4 flex justify-center">
          {isLoading && (
            <div className="w-16 h-16 rounded-full border-4 border-uni-border border-t-uni-pink animate-spin" />
          )}
          {isSuccess && (
            <div className="w-16 h-16 rounded-full bg-uni-green/20 flex items-center justify-center">
              <svg className="text-uni-green" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
          )}
          {isError && (
            <div className="w-16 h-16 rounded-full bg-uni-red/20 flex items-center justify-center">
              <svg className="text-uni-red" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </div>
          )}
        </div>

        {/* Status text */}
        <h2 className="text-lg font-semibold text-uni-text mb-1">
          {isLoading && 'Waiting for confirmation...'}
          {isSuccess && `${title} confirmed!`}
          {isError && 'Transaction failed'}
        </h2>

        {isLoading && (
          <p className="text-sm text-uni-text2 mb-4">
            Your transaction has been submitted to the network
          </p>
        )}

        {/* Tx hash */}
        {txHash && (
          <p className="text-xs font-mono text-uni-text3 mb-4 break-all">
            {txHash.slice(0, 20)}...{txHash.slice(-10)}
          </p>
        )}

        <div className="flex gap-3 justify-center">
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm"
            >
              View on Explorer ↗
            </a>
          )}
          {(isSuccess || isError) && (
            <button onClick={onClose} className="btn-primary text-sm py-2">
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
