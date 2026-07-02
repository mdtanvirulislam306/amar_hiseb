export function formatMoney(amountMinor: number, currencyCode = 'BDT', showSign = true) {
  const sign = showSign ? (amountMinor < 0 ? '-' : amountMinor > 0 ? '+' : '') : amountMinor < 0 ? '-' : ''
  const abs = Math.abs(amountMinor)
  const major = (abs / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const symbol = currencyCode === 'BDT' ? '৳' : currencyCode
  return `${sign}${symbol} ${major}`
}

export function parseMoneyToMinor(value: string): number {
  const cleaned = value.replace(/[^\d.-]/g, '')
  const num = parseFloat(cleaned)
  if (Number.isNaN(num)) return 0
  return Math.round(num * 100)
}

export function savingsRate(incomeMinor: number, expenseMinor: number) {
  if (incomeMinor <= 0) return 0
  const savings = Math.max(0, incomeMinor - expenseMinor)
  return Math.round((savings / incomeMinor) * 100)
}
