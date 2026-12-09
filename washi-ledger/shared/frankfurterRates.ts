interface FrankfurterRate {
  date: string
  base: string
  quote: string
  rate: number
}

export async function fetchFrankfurterRates(
  base: string,
  quotes: string[],
  { range, requestInit }: { range?: { from: string; to: string }; requestInit?: RequestInit } = {},
): Promise<FrankfurterRate[]> {
  const query = new URLSearchParams({ base, quotes: quotes.join(','), ...range })
  const response = await fetch(`https://api.frankfurter.dev/v2/rates?${query}`, requestInit)
  if (!response.ok) throw new Error(`汇率数据源返回${response.status}`)

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every((row) =>
    row?.base === base && quotes.includes(row.quote) && typeof row.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && Number.isFinite(row.rate) && row.rate > 0
  )) throw new Error('汇率数据源返回格式不符')
  return data
}
