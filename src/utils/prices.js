import { CurrencyAmount, Percent, Price } from '@uniswap/sdk-core'
import { Pool, TickMath, nearestUsableTick, TICK_SPACINGS } from '@uniswap/v3-sdk'

/**
 * Convert a sqrtPriceX96 to a human-readable price ratio
 */
export function sqrtPriceX96ToPrice(sqrtPriceX96, token0, token1) {
  try {
    const Q96 = 2n ** 96n
    const price = (BigInt(sqrtPriceX96) * BigInt(sqrtPriceX96)) / (Q96 * Q96)
    const adjustedPrice =
      (Number(price) * 10 ** token0.decimals) / 10 ** token1.decimals
    return adjustedPrice
  } catch {
    return null
  }
}

/**
 * Calculate price impact of a trade in percent
 * Returns a Percent object
 */
export function calculatePriceImpact(inputAmount, outputAmount, midPrice) {
  if (!inputAmount || !outputAmount || !midPrice) return null
  try {
    const exactQuote = midPrice.quote(inputAmount)
    const slippage = exactQuote.subtract(outputAmount).divide(exactQuote)
    return new Percent(slippage.numerator, slippage.denominator)
  } catch {
    return null
  }
}

/**
 * Get the minimum amount out after slippage
 */
export function minimumAmountOut(amount, slippagePct) {
  if (!amount) return null
  const slippage = new Percent(
    Math.floor(slippagePct * 100),
    10000
  )
  return amount.multiply(new Percent(1).subtract(slippage))
}

/**
 * Compute the USD value of a token amount using a simple price map
 * priceMap: { symbol: usdPrice }
 */
export function usdValue(tokenAmount, tokenSymbol, priceMap) {
  if (!tokenAmount || !priceMap) return null
  const price = priceMap[tokenSymbol]
  if (!price) return null
  return Number(tokenAmount) * Number(price)
}

/**
 * Round a price down to usable ticks
 */
export function priceToUsableTick(price, tickSpacing, token0, token1, isLower) {
  try {
    const sqrtRatio = TickMath.getSqrtRatioAtTick(
      TickMath.getTickAtSqrtRatio(
        encodeSqrtRatioX96(price, token0.decimals, token1.decimals)
      )
    )
    const rawTick = TickMath.getTickAtSqrtRatio(sqrtRatio)
    return nearestUsableTick(rawTick, tickSpacing)
  } catch {
    return isLower ? TickMath.MIN_TICK : TickMath.MAX_TICK
  }
}

/**
 * Encode a price as sqrtRatioX96 BigInt
 */
export function encodeSqrtRatioX96(price, decimals0, decimals1) {
  const Q96 = BigInt('79228162514264337593543950336') // 2^96
  const adjustedPrice = price * (10 ** decimals1) / (10 ** decimals0)
  const sqrtPrice = Math.sqrt(adjustedPrice)
  return BigInt(Math.floor(sqrtPrice * Number(Q96)))
}

/**
 * Format a slippage value as a Percent
 */
export function toSlippagePercent(slippagePct) {
  return new Percent(Math.floor(slippagePct * 100), 10000)
}

/**
 * Helper: sort tokens for V3 pool (token0 < token1 by address)
 */
export function sortTokens(tokenA, tokenB) {
  return tokenA.address.toLowerCase() < tokenB.address.toLowerCase()
    ? [tokenA, tokenB]
    : [tokenB, tokenA]
}
