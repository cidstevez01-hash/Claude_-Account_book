// Mutable isolated API responses exercise actual edit/copy/delete and route restoration.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'winterRuntime.browser.cjs');
const prefix=fs.readFileSync(file,'utf8').split('(async()=>{')[0]
 .replace('http://127.0.0.1:5275','http://127.0.0.1:5331')
 .replace("const out=path.resolve(app,'../tmp/winter-release-check');","const out=path.resolve(app,'../tmp/category-detail-return');")
 .replaceAll('Math.floor(Date.now()/1000)+86400',"Math.floor(new Date('2030-01-01T00:00:00Z').getTime()/1000)");
const body=String.raw`
const fixture=JSON.parse(fs.readFileSync(path.resolve(app,'../design-assets/monthly-expense-comparison/history/20261129-12/fixture.json'),'utf8'));
fixture.categories.find(c=>c.code==='food').icon='bowl';
const seedCatalog={expenseCategories:fixture.categories.filter(c=>c.type==='expense'),incomeCategories:fixture.categories.filter(c=>c.type==='income'),paymentMethods:[{id:'cash',code:'cash',zh:'现金',ja:'現金',icon:'pm-cash',pointRate:null}],expenseTags:[],incomeTags:[],pointRules:[]};
async function scenario(name,kind,action,{theme='winter',dim='day',previousMonth=false,nativeTransitions=false,entries=fixture.entries,edge='middle'}={}){
 if(process.env.CATEGORY_RETURN_CASE&&!name.includes(process.env.CATEGORY_RETURN_CASE))return;
 let test;try{
 test=await setup({theme,lang:'ja',entries,nativeTransitions,fixture:{catalog:seedCatalog,categories:fixture.categories}});
 const {page,ctx}=test;await page.clock.setFixedTime(new Date('2026-11-30T03:00:00Z'));await page.emulateMedia({reducedMotion:'reduce'});
 const model={rows:entries.map(row),writes:[],readDelay:0,failDelete:false};
 await ctx.route(/\/entries(?:\/|$|\?)/,async route=>{const req=route.request(),u=new URL(req.url()),reply=v=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(v)});
  if(req.method()==='GET'&&u.pathname.endsWith('/entries')){if(model.readDelay)await new Promise(r=>setTimeout(r,model.readDelay));return reply({entries:model.rows});}
  if(req.method()==='POST'&&u.pathname.endsWith('/entries/upsert-bulk')){const payload=req.postDataJSON();model.writes.push(payload);for(const e of payload.entries){const i=model.rows.findIndex(r=>r.id===e.id);if(i<0)model.rows.push(e);else model.rows[i]=e;}model.readDelay=350;return reply({ok:true});}
  if(req.method()==='DELETE'){if(model.failDelete)return route.fulfill({status:500,contentType:'application/json',body:JSON.stringify({error:'isolated deletion failure'})});const id=u.pathname.split('/').at(-1);model.writes.push({delete:id});model.rows=model.rows.filter(r=>r.id!==id);return reply({ok:true});}
  return route.abort();
 });
 await go(page,kind==='stats'?'/stats':'/');
 if(previousMonth){await page.getByRole('button',{name:'前の月',exact:true}).click();await page.getByText('2026年10月',{exact:true}).waitFor();}
 if(dim==='month')await page.getByRole('button',{name:'月別',exact:true}).first().click();
 if(kind==='stats')await page.locator('[data-trend-legend="aggregate"] [role="button"]').filter({hasText:'食費'}).click();else await page.getByRole('button').filter({hasText:'食費'}).first().click();
 let sheet=page.locator('[data-category-detail-sheet="'+kind+'"]');await sheet.waitFor();await page.waitForFunction(kind=>{const s=document.querySelector('[data-category-detail-sheet="'+kind+'"]');return s&&new DOMMatrix(getComputedStyle(s.children[1]).transform).m42===0;},kind);
 let list=sheet.locator('[data-category-list]');const cards=sheet.locator('.entry-card'),count=await cards.count(),index=edge==='last'?count-1:Math.max(0,Math.min(15,count-2)),card=cards.nth(index);await card.scrollIntoViewIfNeeded();
 const selectedId=(await card.getAttribute('id')).slice('cat-entry-'.length),beforeTop=await card.evaluate(el=>el.getBoundingClientRect().top),saved=await list.evaluate(el=>el.scrollTop),mainTop=await page.locator('main').evaluate(el=>el.scrollTop);if(count>2)assert(saved>0);
 const nextId=count>1?await cards.nth(index+1<count?index+1:index-1).getAttribute('id'):null;await card.locator('button').first().click();
 let detail=sheet.locator(':scope > div.fixed');await detail.waitFor();
 if(action==='close'){await detail.getByRole('button',{name:'閉じる',exact:true}).click();}
 else if(action==='delete'||action==='cancel-delete'){
  await detail.getByRole('button',{name:'削除',exact:true}).click();const confirm=page.locator('[data-confirm-dialog]');await confirm.waitFor();
  await confirm.getByRole('button',{name:action==='delete'?'削除':'キャンセル',exact:true}).click();await confirm.waitFor({state:'detached'});
  if(action==='delete'){await detail.waitFor({state:'detached'});assert.equal(await list.locator('[id="cat-entry-'+selectedId+'"]').count(),0);if(nextId){const nearby=await list.locator('[id="'+nextId+'"]').boundingBox();if(edge==='last'){const frame=await list.boundingBox();assert(nearby.y>=frame.y-1&&nearby.y+nearby.height<=frame.y+frame.height+1);assert(await list.evaluate(el=>el.scrollTop)>0);}else assert(Math.abs(nearby.y-beforeTop)<2,'deletion did not retain nearby record position');}else{assert.equal(await list.locator('.entry-card').count(),0);assert(await list.getByText('条件に合う記録がありません').count()||await list.innerText());}}
  else{assert.equal(await detail.count(),1);assert(Math.abs(await list.evaluate(el=>el.scrollTop)-saved)<2);}
 }else{
  await detail.getByRole('button',{name:action==='copy'?'コピー':'編集',exact:true}).click();await page.locator('input[inputmode="decimal"]').waitFor();
  if(action==='cancel'){await page.getByRole('button',{name:'返回',exact:true}).click();}
  else{await page.locator('textarea').fill('isolated-updated-note');if(action==='move-out')await page.locator('input[type=date]').fill('2026-09-10');if(action==='move-category')await page.getByRole('button').filter({hasText:'住宅'}).first().click();await page.getByRole('button',{name:/保存$/}).click();}
  await page.waitForURL(kind==='stats'?'**/stats':origin+'/');sheet=page.locator('[data-category-detail-sheet="'+kind+'"]');await sheet.waitFor();list=sheet.locator('[data-category-list]');detail=sheet.locator(':scope > div.fixed');await detail.waitFor();
  if(action!=='cancel')await detail.getByText('isolated-updated-note',{exact:true}).waitFor();
  if(action==='copy'){
   await page.waitForFunction(kind=>new DOMMatrix(getComputedStyle(document.querySelector('[data-category-detail-sheet="'+kind+'"]').children[1]).transform).m42===0,kind);
   const anchor=await list.locator('[id="cat-entry-'+selectedId+'"]').boundingBox();assert(Math.abs(anchor.y-beforeTop)<2,'copy return did not retain original list anchor');
  }else assert(Math.abs(await list.evaluate(el=>el.scrollTop)-saved)<2,'route return did not restore category list scroll');
  if(previousMonth)assert((await sheet.locator(':scope > div.relative').innerText()).includes(dim==='month'?'2026年':'2026年10月'));
  if(dim==='month')assert.equal(await page.getByRole('button',{name:'月別',exact:true}).first().evaluate(el=>el.className.includes('shadow-sm')),true);
  await detail.getByRole('button',{name:'閉じる',exact:true}).click();await detail.waitFor({state:'detached'});
 }
 if(['close','save','cancel','copy'].includes(action)){
  const targetId=action==='copy'?model.writes.at(-1).entries[0].id:selectedId;const target=list.locator('[id="cat-entry-'+targetId+'"]');await page.waitForFunction(id=>document.getElementById('cat-entry-'+id)?.classList.contains('ring-2'),targetId);
  const b=await target.boundingBox(),f=await list.boundingBox();assert(b.y>=f.y-1&&b.y+b.height<=f.y+f.height+1,'returned entry not visible');
 }
 assert(Math.abs(await page.locator('main').evaluate(el=>el.scrollTop)-mainTop)<2,'category restore moved outer page');
 assert.deepEqual(test.state.pageErrors,[]);await page.screenshot({path:path.join(out,name.replace(/[^a-zA-Z0-9_-]/g,'_')+'.png'),scale:'css'});results.push({name,result:'passed',isolatedWrites:model.writes.length});
 }catch(e){results.push({name,result:'failed',error:e.stack?.slice(0,2600)||String(e)});}finally{await test?.ctx.close();}console.log(name+': '+results.at(-1)?.result);
}
(async()=>{fs.mkdirSync(out,{recursive:true});try{
 server=spawn(process.execPath,[path.join(app,'node_modules/vite/bin/vite.js'),'--host','127.0.0.1','--port','5331','--strictPort'],{cwd:app,windowsHide:true,stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Vite timeout')),25000);server.stdout.on('data',d=>{if(d.toString().includes('Local:')){clearTimeout(timer);resolve();}});server.on('error',reject);});browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 for(const kind of['dashboard','stats'])for(const action of['close','cancel','save','copy','delete','cancel-delete','move-out'])await scenario(kind+' '+action,kind,action);
 const older=fixture.entries.filter(e=>e.catCode==='food'&&e.date.startsWith('2026-11')).map((e,i)=>({...e,id:'oct-'+i,date:e.date.replace('2026-11','2026-10')}));
 for(const dim of['day','month'])await scenario('stats previous month '+dim,'stats','save',{previousMonth:true,dim,theme:'winter-silver',nativeTransitions:true,entries:[...fixture.entries,...older]});
 for(const kind of['dashboard','stats']){
  await scenario('edge '+kind+' last deletion',kind,'delete',{edge:'last'});
  await scenario('edge '+kind+' only deletion',kind,'delete',{entries:fixture.entries.filter(e=>e.catCode!=='food'||e.id===fixture.entries.find(f=>f.catCode==='food'&&f.date.startsWith('2026-11')).id)});
  await scenario('edge '+kind+' moved category',kind,'move-category');
 }
}finally{await browser?.close();if(server)await new Promise(resolve=>{server.once('exit',resolve);server.kill();});fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({scope:'Actual React chart detail, mutable isolated API, no live account writes. Edit/copy/save/cancel/deletion and source-month restoration.',results},null,2));}console.log(JSON.stringify(results));if(results.some(x=>x.result!=='passed'))process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1});
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(prefix+body,file);
