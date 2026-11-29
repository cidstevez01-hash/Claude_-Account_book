import { createServer } from '../node_modules/vite/dist/node/index.js'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const root = path.dirname(app)
const approved = process.argv.includes('--approved')
const approvedDir = path.join(root, 'design-assets/monthly-expense-comparison/history/20261129-05')
const plugin = {
  name: 'approved-expense-preview', enforce: 'pre',
  load(id) {
    if (id.replaceAll('\\', '/').split('?')[0] !== path.join(app, 'src/features/stats/StatsPage.tsx').replaceAll('\\', '/')) return
    const source = fs.readFileSync(path.join(approvedDir, 'StatsPage.preview.tsx'), 'utf8')
    return source.replace(/^import \{ ExpandableExpenseSummaryPreview \}.*$/m, `import { ExpandableExpenseSummaryPreview } from ${JSON.stringify('/@fs/' + path.join(approvedDir, 'ExpandableExpenseSummary.preview.tsx').replaceAll('\\', '/'))}`)
  },
}
const server = await createServer({ root: app, configFile: path.join(app, 'vite.config.ts'), resolve: { dedupe: ['react', 'react-dom'] }, server: { host: '127.0.0.1', port: 5320, strictPort: true, fs: { allow: [root] } }, plugins: approved ? [plugin] : [] })
await server.listen()
console.log('COMPARISON_READY')
