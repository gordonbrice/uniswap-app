import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import SwapPage from './pages/SwapPage'
import LiquidityPage from './pages/LiquidityPage'
import PoolExplorer from './pages/PoolExplorer'
import Portfolio from './pages/Portfolio'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/swap" replace />} />
        <Route path="/swap" element={<SwapPage />} />
        <Route path="/liquidity" element={<LiquidityPage />} />
        <Route path="/pools" element={<PoolExplorer />} />
        <Route path="/portfolio" element={<Portfolio />} />
        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/swap" replace />} />
      </Routes>
    </Layout>
  )
}
