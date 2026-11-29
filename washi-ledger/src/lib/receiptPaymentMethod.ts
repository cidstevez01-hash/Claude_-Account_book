import type { PaymentMethod } from '../types'

const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[\s・·_-]/g, '')
const aliases: Record<string, string[]> = {
  cash: ['cash', '現金', '现金', '現計'],
  credit: ['credit', 'card', 'credit card', 'creditcard', 'クレジット', 'クレジットカード', 'カード', '信用卡'],
  merpay: ['merpay', 'メルペイ', 'メルベイ'],
  rakuten: ['rakuten', 'rakutenpay', '楽天ペイ'],
  paypay: ['paypay', 'ペイペイ'],
  paidy: ['paidy', 'ペイディ', 'ペイディー', 'あと払いペイディ'],
  suica: ['suica', 'スイカ'],
  amazon: ['amazon', 'amazonpay', 'amazon pay', 'アマゾンペイ'],
  bank: ['bank', 'bank transfer', '銀行振込', '银行转账'],
}
const networks = ['visa', 'mastercard', 'jcb', 'americanexpress', 'amex', 'dinersclub']
const family = (value: string) => Object.keys(aliases).find(key => aliases[key].some(alias => normalize(alias) === value))

/** Match only the AI's printed tender field, never merchant names or free-form OCR/notes. */
export function matchReceiptPaymentMethod(raw: string | null | undefined, methods: PaymentMethod[]): string | null {
  if (!raw?.trim()) return null
  const value = normalize(raw)
  // Reject promotions, balances and compound tenders rather than guessing a brand.
  if (/キャンペーン|広告|獲得|付与|進呈|利用可能|残高|campaign|promotion|ポイント|积分|point|[+＋/／、,]|または|併用/.test(value)) return null
  const labels = (method: PaymentMethod) => [method.code, method.zh, method.ja].map(normalize)
  const exact = methods.filter(method => labels(method).includes(value))
  if (exact.length) return exact.length === 1 ? exact[0].code : null
  const key = family(value) ?? (networks.includes(value) ? 'credit' : undefined)
  if (!key) return null
  const candidates = methods.filter(method => labels(method).some(label => family(label) === key))
  return candidates.length === 1 ? candidates[0].code : null
}
