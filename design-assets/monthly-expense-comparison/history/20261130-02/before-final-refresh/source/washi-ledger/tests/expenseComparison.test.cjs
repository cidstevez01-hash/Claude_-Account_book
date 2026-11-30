const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const assert = require('node:assert/strict'), test = require('node:test')
const ts = require('typescript')
const app = path.resolve(__dirname, '..')
function load(file) {
  const exports = {}
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(app, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require })
  return exports
}
const { monthlyExpenseComparison, expenseChange } = load('src/data/expenseComparison.ts')
const { toDisplayEntries } = load('src/data/currencyDisplay.ts')
const entry = (date, amount, catCode = 'food', type = 'expense', currency = 'JPY') => ({ date, amount, catCode, type, currency })
const plain = (value) => JSON.parse(JSON.stringify(value))

test('hidden prior-only categories remain in the total denominator; income and other months are excluded', () => {
  const entries = [entry('2026-10-01', 100), entry('2026-10-31', 100, 'medical'), entry('2026-11-01', 150), entry('2026-11-30', 20, 'new'), entry('2026-10-01', 900, 'salary', 'income'), entry('2026-09-30', 999)]
  const before = JSON.stringify(entries)
  const result = monthlyExpenseComparison(entries, new Date(2026, 10, 1))
  assert.equal(result.previousTotal, 200)
  assert.deepEqual(plain(result.rows), [{ code: 'food', current: 150, previous: 100 }, { code: 'new', current: 20, previous: 0 }])
  assert.equal(expenseChange(170, result.previousTotal).percentage, 15)
  assert.equal(JSON.stringify(entries), before)
})
test('January compares to December of the previous year', () => {
  const result = monthlyExpenseComparison([entry('2025-12-31', 80), entry('2026-01-01', 100), entry('2026-12-01', 999)], new Date(2026, 0, 28))
  assert.equal(result.previousTotal, 80)
  assert.deepEqual(plain(result.rows), [{ code: 'food', current: 100, previous: 80 }])
})
test('a zero-current month has an empty list but keeps the 100% decrease', () => {
  const result = monthlyExpenseComparison([entry('2026-10-31', 12000, 'medical')], new Date(2026, 10, 1))
  assert.equal(result.rows.length, 0)
  assert.deepEqual(plain(expenseChange(0, result.previousTotal)), { tone: 'down', percentage: 100 })
})
test('zero baseline has no Infinity; new, flat, increase and decrease are distinct', () => {
  assert.deepEqual(plain(expenseChange(20, 0)), { tone: 'up', percentage: null })
  assert.deepEqual(plain(expenseChange(0, 0)), { tone: 'flat', percentage: 0 })
  assert.deepEqual(plain(expenseChange(100, 100)), { tone: 'flat', percentage: 0 })
  assert.deepEqual(plain(expenseChange(125, 100)), { tone: 'up', percentage: 25 })
  assert.deepEqual(plain(expenseChange(75, 100)), { tone: 'down', percentage: 25 })
})
test('both months use the existing currency conversion before comparison', () => {
  const entries = toDisplayEntries([entry('2026-10-31', 10, 'food', 'expense', 'USD'), entry('2026-11-01', 750)], 'JPY', { base: 'JPY', rates: { USD: 0.01 } })
  const result = monthlyExpenseComparison(entries, new Date(2026, 10, 1))
  assert.equal(result.previousTotal, 1000)
  assert.deepEqual(plain(expenseChange(result.rows[0].current, result.previousTotal)), { tone: 'down', percentage: 25 })
})
