import { createServer } from '../../../../washi-ledger/node_modules/vite/dist/node/index.js'
import fs from 'node:fs'
import path from 'node:path'
const root=process.cwd(),app=path.join(root,'washi-ledger'),asset=path.join(root,'design-assets/monthly-expense-comparison/history/20261129-12')
const candidate=process.argv.includes('--candidate')
const server=await createServer({root:app,configFile:path.join(app,'vite.config.ts'),resolve:{dedupe:['react','react-dom']},server:{host:'127.0.0.1',port:5328,strictPort:true,fs:{allow:[root]}},plugins:candidate?[{name:'connected-comparison-preview',enforce:'pre',load(id){const file=id.replaceAll('\\','/').split('?')[0];if(file===path.join(app,'src/features/stats/ExpandableExpenseSummary.tsx').replaceAll('\\','/'))return fs.readFileSync(path.join(asset,'ExpandableExpenseSummary.preview.tsx'),'utf8');if(file===path.join(app,'src/features/stats/ExpandableExpenseSummary.css').replaceAll('\\','/'))return fs.readFileSync(file,'utf8')+'\n'+fs.readFileSync(path.join(asset,'connected-panel.preview.css'),'utf8')+'\n'+fs.readFileSync(path.join(asset,'border-effects.preview.css'),'utf8')}}]:[]})
await server.listen();console.log('PANEL_PREVIEW_READY')
