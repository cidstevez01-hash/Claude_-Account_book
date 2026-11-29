const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test'),ts=require('typescript')
const exportsObject={}
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.resolve(__dirname,'../src/lib/fabFanLayout.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:exportsObject})
const {fabFanOffsets}=exportsObject
for(const[width,height]of[[320,568],[390,844],[430,932],[1280,844]])for(const side of['left','right'])for(const placement of['top','middle','bottom']){
 test(`two fan actions stay inside screen/header and do not overlap: ${width}x${height} ${side} ${placement}`,()=>{
  const top=placement==='top'?76:placement==='bottom'?height-64:(height-58)/2
  const rect={left:side==='left'?6:width-64,top,width:58,height:58},cx=rect.left+29,cy=top+29
  const offsets=fabFanOffsets(rect,{width,height},2,80)
  const centers=offsets.map(o=>({x:cx+o.x,y:cy+o.y}))
  assert.equal(centers.length,2)
  for(const c of centers){assert(c.x-24>=16);assert(c.x+24<=width-16);assert(c.y-24>=80);assert(c.y+24<=height-16);assert(Math.hypot(c.x-cx,c.y-cy)>=29+24+12)}
  assert(Math.hypot(centers[0].x-centers[1].x,centers[0].y-centers[1].y)>=48+12)
  assert.notEqual(centers[0].x,centers[1].x)
 })
}
