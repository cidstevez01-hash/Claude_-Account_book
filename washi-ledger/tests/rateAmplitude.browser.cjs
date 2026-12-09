// Actual rate UI; all FX/API responses are isolated fixtures, never live quotations.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'winterRuntime.browser.cjs');
const prefix=fs.readFileSync(file,'utf8').split('(async()=>{')[0]
 .replace('http://127.0.0.1:5275','http://127.0.0.1:5332')
 .replace("const out=path.resolve(app,'../tmp/winter-release-check');","const out=path.resolve(app,process.env.RATE_TEST_OUT||'../tmp/rate-amplitude');")
 .replaceAll('Math.floor(Date.now()/1000)+86400',"Math.floor(new Date('2030-01-01T00:00:00Z').getTime()/1000)");
const body=String.raw`
function response(days,base='JPY',target='CNY'){
 const values=base==='TWD'?[4.8,4.9,5]:target==='TWD'?[.19,.21,.2]:base==='USD'?[7.35,7.10,7.20]:days===30?[.044,.040,.042]:days===365?[.048,.036,.0415]:[.0419,.0413,.0415];
 const points=values.map((rate,i)=>({date:['2026-12-01','2026-12-02','2026-12-03'][i],rate}));const high=Math.max(...values),low=Math.min(...values);
 return {points,high,low,volatilityPct:(high-low)/low*100,pctChange:(values.at(-1)-values[0])/values[0]*100};
}
async function scenario(name,theme,fn,{width=390,lang='ja',settingsCurrency}={}){
 let test;try{test=await setup({theme,lang});const {ctx,page}=test;await page.setViewportSize({width,height:844});await page.clock.setFixedTime(new Date('2026-12-04T03:00:00Z'));await page.emulateMedia({reducedMotion:'reduce'});
 const model={calls:[],centralCalls:0,empty:false,error:false,missingAmplitude:false,flat:false,delays:{},failPrimary:false,fallbacks:[]};
 await ctx.route('https://api.exchangerate.fun/**',r=>{
  if(model.failPrimary)return r.fulfill({status:503});
  const base=new URL(r.request().url()).searchParams.get('base');
  const rates=base==='TWD'?{JPY:5,CNY:.22,USD:.03}:{JPY:1,CNY:.0415,USD:.0068,TWD:.2};
  return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({base,timestamp:1796299200,rates})});
 });
 await ctx.route('https://api.frankfurter.dev/v2/rates?*',r=>{
  const query=new URL(r.request().url()).searchParams,base=query.get('base'),quotes=query.get('quotes').split(',');
  model.fallbacks.push({base,quotes});
  const rows=quotes.map(quote=>({date:'2026-12-04',base,quote,rate:quote==='TWD'?.2:quote==='JPY'?5:.22}));
  return r.fulfill({contentType:'application/json',body:JSON.stringify(rows)});
 });
 await ctx.route('**/rate/central-bank-rates',r=>{model.centralCalls++;return r.fulfill({contentType:'application/json',body:'{"rates":{}}'});});
 await ctx.route('**/rate/history-stats?*',async r=>{const url=new URL(r.request().url()),days=Number(url.searchParams.get('days'));model.calls.push({days,base:url.searchParams.get('base'),target:url.searchParams.get('target')});const data=response(days,url.searchParams.get('base'),url.searchParams.get('target'));if(model.empty)Object.assign(data,{points:[],high:null,low:null,volatilityPct:null});if(model.missingAmplitude)data.volatilityPct=null;if(model.flat)Object.assign(data,{points:data.points.map(p=>({...p,rate:.0415})),high:.0415,low:.0415,volatilityPct:0,pctChange:0});const status=model.error?500:200;const delay=model.delays[days]??0;if(delay)await new Promise(resolve=>setTimeout(resolve,delay));await r.fulfill({status,contentType:'application/json',body:JSON.stringify(status===500?{error:'isolated rate error'}:data)});});
 await go(page,'/rate');await page.locator('[data-rate-amplitude-value]').waitFor();await fn({page,model});
 assert.equal(model.centralCalls,0,'removed interest endpoint still requested');assert.deepEqual(test.state.pageErrors,[]);
 if(settingsCurrency){assert(test.state.writes.length>0);assert(test.state.writes.every(write=>write.currency===settingsCurrency));}
 else assert.equal(test.state.writes.length,0);
 results.push({name,result:'passed'});
 }catch(e){results.push({name,result:'failed',error:e.stack?.slice(0,2300)||String(e)});}finally{await test?.ctx.close();}console.log(name+': '+results.at(-1)?.result);
}
async function value(page,expected){await page.waitForFunction(expected=>document.querySelector('[data-rate-amplitude-value]')?.textContent.trim()===expected,expected);}
async function choose(page,index){const labels=['過去1週間','過去1か月','過去1年'];await page.getByRole('button',{name:labels[index],exact:true}).click();}
(async()=>{fs.mkdirSync(out,{recursive:true});try{
 server=spawn(process.execPath,[path.join(app,'node_modules/vite/bin/vite.js'),'--host','127.0.0.1','--port','5332','--strictPort'],{cwd:app,windowsHide:true,stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Vite timeout')),25000);server.stdout.on('data',d=>{if(d.toString().includes('Local:')){clearTimeout(timer);resolve();}});server.on('error',reject);});browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 for(const theme of['default','nostalgia','summer','autumn','winter','winter-silver'])await scenario('three aligned metrics '+theme,theme,async({page})=>{await value(page,'1.45%');const stats=page.locator('[data-rate-period-stats]');await stats.scrollIntoViewIfNeeded();const columns=await stats.locator(':scope > div').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,right:b.right,text:el.textContent};}));assert.equal(columns.length,3);assert(Math.max(...columns.map(c=>c.w))-Math.min(...columns.map(c=>c.w))<1);assert.equal(new Set(columns.map(c=>c.y)).size,1);assert(!columns.some(c=>/金利|政策/.test(c.text)));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(out,theme+'.png'),scale:'css'});});
 await scenario('periods, currency and missing data','winter',async({page,model})=>{await choose(page,1);await value(page,'10.00%');await choose(page,2);await value(page,'33.33%');await choose(page,0);await value(page,'1.45%');await page.locator('select').first().selectOption('USD');await value(page,'3.52%');model.missingAmplitude=true;await choose(page,1);await value(page,'—');model.missingAmplitude=false;model.flat=true;await choose(page,2);await value(page,'0.00%');model.flat=false;model.empty=true;await choose(page,0);await page.getByText('この期間のデータはありません',{exact:true}).waitFor();assert.equal(await page.locator('[data-rate-period-stats]').count(),0);model.empty=false;model.error=true;await choose(page,1);await page.getByText('isolated rate error',{exact:true}).waitFor();assert.equal(await page.locator('[data-rate-period-stats]').count(),0);});
 await scenario('latest selected period wins delayed replies','winter-silver',async({page,model})=>{model.delays={30:500,365:40};await choose(page,1);await choose(page,2);await value(page,'33.33%');await page.waitForTimeout(650);assert.equal((await page.locator('[data-rate-amplitude-value]').textContent()).trim(),'33.33%');});
 await scenario('Chinese narrow layout','winter-silver',async({page})=>{await value(page,'1.45%');const stats=page.locator('[data-rate-period-stats]');await stats.scrollIntoViewIfNeeded();assert(await stats.getByText('期间振幅',{exact:true}).count());const b=await stats.boundingBox();assert(b.x>=0&&b.x+b.width<=320);await page.screenshot({path:path.join(out,'chinese-320.png'),scale:'css'});},{width:320,lang:'zh'});
 await scenario('Taiwan dollar in both directions, fallback and persisted settings','winter-silver',async({page,model})=>{
  const selects=page.locator('select');
  const converted=expected=>page.waitForFunction(expected=>document.querySelectorAll('input[type="number"]')[1]?.value===expected,expected);
  assert.equal(await selects.last().locator('option[value=TWD]').textContent(),'TWD · 台湾ドル');
  await selects.last().selectOption('TWD');
  await converted('20.00');
  await page.getByRole('button',{name:'通貨を入れ替え',exact:true}).click();
  await converted('500.00');
  assert(model.calls.some(call=>call.base==='TWD'&&call.target==='JPY'));
  assert(model.calls.some(call=>call.base==='JPY'&&call.target==='TWD'));
  model.failPrimary=true;
  const twdFallback=page.waitForResponse(response=>response.url().startsWith('https://api.frankfurter.dev/v2/rates?')&&new URL(response.url()).searchParams.get('base')==='TWD');
  await page.getByRole('button',{name:'金額をクリアしてレートを更新',exact:true}).click();
  await twdFallback;
  await converted('500.00');
  assert(model.fallbacks.some(call=>call.base==='TWD'&&call.quotes.includes('JPY')));
  const fallback=page.waitForResponse(response=>response.url().startsWith('https://api.frankfurter.dev/v2/rates?')&&new URL(response.url()).searchParams.get('base')==='JPY');
  await page.getByRole('button',{name:'通貨を入れ替え',exact:true}).click();
  await fallback;
  await converted('20.00');
  assert(model.fallbacks.some(call=>call.base==='JPY'&&call.quotes.includes('TWD')));
  await go(page,'/settings');
  const currency=page.getByRole('combobox',{name:'通貨',exact:true});
  const save=page.waitForResponse(response=>response.request().method()==='POST'&&response.url().includes('/user_settings'));
  await currency.selectOption('TWD');
  assert.equal((await save).request().postDataJSON().currency,'TWD');
  await go(page,'/settings');
  assert.equal(await currency.inputValue(),'TWD');
  assert.equal(await currency.locator('option:checked').textContent(),'台湾ドル (TWD)');
  await go(page,'/add');
  await page.getByText('NT$',{exact:true}).waitFor();
 },{settingsCurrency:'TWD'});
}finally{await browser?.close();if(server)await new Promise(resolve=>{server.once('exit',resolve);server.kill();});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({scope:'Actual React rate page with isolated FX and API replies. Six themes, periods, currency, no interest request, invalid/empty/error/flat data and response ordering.',results},null,2));}console.log(JSON.stringify(results));if(results.some(x=>x.result!=='passed'))process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(prefix+body,file);
