import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Link, useLocation } from 'react-router-dom'
import { useChainId } from 'wagmi'
import clsx from 'clsx'

const NAV_LINKS = [
  { path: '/swap',      label: 'Swap' },
  { path: '/liquidity', label: 'Liquidity' },
  { path: '/pools',     label: 'Pools' },
  { path: '/portfolio', label: 'Portfolio' },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-uni-border bg-uni-bg/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/swap" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-full gradient-pink flex items-center justify-center text-white font-bold text-sm select-none">
            U
          </div>
          <span className="font-semibold text-uni-text hidden sm:block">UniDEX</span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1 bg-uni-surface border border-uni-border rounded-xl2 p-1">
          {NAV_LINKS.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={clsx(
                'px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-150',
                pathname.startsWith(path)
                  ? 'bg-uni-surface2 text-uni-text'
                  : 'text-uni-text2 hover:text-uni-text'
              )}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Wallet Connect */}
        <div className="shrink-0">
          <ConnectButton
            accountStatus="avatar"
            chainStatus="icon"
            showBalance={false}
          />
        </div>
      </div>
    </nav>
  )
}
