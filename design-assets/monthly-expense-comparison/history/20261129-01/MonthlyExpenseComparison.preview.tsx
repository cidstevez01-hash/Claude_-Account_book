import { useMemo, useState } from 'react'
import type { Category, Entry, Lang } from '../../../../washi-ledger/src/types'
import { catLabel } from '../../../../washi-ledger/src/lib/catalogLabel'
import { formatCurrency, formatAmountNoSymbol, symbolFor } from '../../../../washi-ledger/src/data/currencyDisplay'
import './comparison-preview.css'

interface Props { entries: Entry[]; categories: Category[]; month: Date; currency: string; lang: Lang }
const copy = {
  zh: {title:'支出月比',same:'上月同期',full:'上月整月',total:'总支出',against:'对比',category:'分类',change:'增减',now:'本月',previous:'上月',more:'多花',less:'少花',flat:'持平',new:'新增',zero:'本月未支出',all:'查看全部',collapse:'收起',count:'个分类',empty:'这两个月还没有支出记录',fullPeriod:'整月对比',sort:'按增减金额排序'},
  ja: {title:'前月との比較',same:'同日まで',full:'前月全体',total:'支出合計',against:'比較',category:'カテゴリ',change:'増減',now:'今月',previous:'前月',more:'増加',less:'減少',flat:'変化なし',new:'新規',zero:'今月は支出なし',all:'すべて表示',collapse:'閉じる',count:'カテゴリ',empty:'比較できる支出がありません',fullPeriod:'月全体で比較',sort:'増減額の大きい順'},
}
const dateKey = (year:number, month:number, day:number) => `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`

/** Independent design preview: consumes the same converted entries and month as the existing StatsPage. */
export function MonthlyExpenseComparisonPreview({ entries, categories, month, currency, lang }:Props) {
  const text=copy[lang], [basis,setBasis]=useState<'same'|'full'>('same'), [expanded,setExpanded]=useState(false)
  const now=new Date(), year=month.getFullYear(), m=month.getMonth(), previous=new Date(year,m-1,1)
  const isCurrent=year===now.getFullYear()&&m===now.getMonth()
  const same=isCurrent&&basis==='same'
  const endDay=isCurrent?now.getDate():new Date(year,m+1,0).getDate()
  const previousEnd=same?Math.min(endDay,new Date(year,m,0).getDate()):new Date(year,m,0).getDate()
  const from=dateKey(year,m,1), to=dateKey(year,m,endDay)
  const prevFrom=dateKey(previous.getFullYear(),previous.getMonth(),1), prevTo=dateKey(previous.getFullYear(),previous.getMonth(),previousEnd)
  const rows=useMemo(()=>{
    const map=new Map<string,{code:string;current:number;previous:number}>()
    for(const e of entries){
      if(e.type!=='expense')continue
      const current=e.date>=from&&e.date<=to, prior=e.date>=prevFrom&&e.date<=prevTo
      if(!current&&!prior)continue
      const row=map.get(e.catCode)??{code:e.catCode,current:0,previous:0}
      if(current)row.current+=e.amount
      if(prior)row.previous+=e.amount
      map.set(e.catCode,row)
    }
    return [...map.values()].map(r=>({...r,delta:r.current-r.previous,category:categories.find(c=>c.code===r.code)})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)||b.current-a.current||a.code.localeCompare(b.code))
  },[entries,categories,from,to,prevFrom,prevTo])
  const current=rows.reduce((sum,r)=>sum+r.current,0), prior=rows.reduce((sum,r)=>sum+r.previous,0), delta=current-prior
  const tone=(value:number)=>value>0?'up':value<0?'down':'flat'
  const percent=(value:number,base:number)=>`${(Math.abs(value)/base*100).toFixed(1)}%`
  const deltaLabel=(value:number,base:number)=>value===0?text.flat:base===0?text.new:`${percent(value,base)} ${value>0?text.more:text.less}`
  const arrow=(value:number)=>value>0?'↑':value<0?'↓':'—'
  const previousLabel=same?text.same:text.full
  return <section className="expense-comparison mx-md mb-lg rounded-xl border-[1.5px] border-dashed border-outline-variant papercut-shadow" data-expense-comparison data-basis={same?'same':'full'} aria-label={text.title}>
    <div className="comparison-heading">
      <h3 className="font-serif text-headline-md text-on-surface">{text.title}</h3>
      {isCurrent?<div className="comparison-basis" role="group" aria-label={previousLabel}>
        {(['same','full'] as const).map(key=><button key={key} type="button" aria-pressed={basis===key} onClick={()=>setBasis(key)}>{text[key]}</button>)}
      </div>:<span className="comparison-period-note">{text.fullPeriod}</span>}
    </div>
    <p className="comparison-range">{m+1}/1–{m+1}/{endDay}<span>{text.against}</span>{previous.getMonth()+1}/1–{previous.getMonth()+1}/{previousEnd}</p>
    <div className="comparison-total">
      <div><p className="comparison-total-label">{text.total}</p><p className="comparison-current font-serif" data-comparison-total>{formatCurrency(current,currency)}</p><p className="comparison-previous">{previousLabel} <span>{formatCurrency(prior,currency)}</span></p></div>
      <div className="comparison-delta" data-tone={tone(delta)}><strong>{arrow(delta)} {delta===0?text.flat:`${text[delta>0?'more':'less']} ${formatAmountNoSymbol(Math.abs(delta),currency)}`}</strong><span>{delta===0?'—':prior>0?`${delta>0?'+':'−'}${percent(delta,prior)}`:text.new}</span></div>
    </div>
    {rows.length>0?<>
      <div className="comparison-column-labels" aria-hidden="true"><span>{text.category}</span><span>{text.now} / {text.previous} · {symbolFor(currency)}</span><span>{text.change}</span></div>
      <div className="comparison-rows" data-comparison-rows>
        {(expanded?rows:rows.slice(0,3)).map(row=><div className="comparison-row" key={row.code} data-category={row.code}>
          <div className="comparison-category"><i style={{background:row.category?.color??'var(--cmp-accent)'}} aria-hidden="true"/><span>{row.category?catLabel(row.category,lang):row.code}</span></div>
          <div className="comparison-amounts"><strong className="font-serif">{formatAmountNoSymbol(row.current,currency)}</strong><span>{formatAmountNoSymbol(row.previous,currency)}</span></div>
          <div className="comparison-row-delta" data-tone={tone(row.delta)}><strong>{arrow(row.delta)} {formatAmountNoSymbol(Math.abs(row.delta),currency)}</strong><span>{row.current===0&&row.previous>0?text.zero:deltaLabel(row.delta,row.previous)}</span></div>
        </div>)}
      </div>
      {rows.length>3&&<button className="comparison-expand" type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?text.collapse:`${text.all} · ${rows.length} ${text.count}`}<span aria-hidden="true">{expanded?'⌃':'⌄'}</span></button>}
      <p className="comparison-sort-note">{text.sort}</p>
    </>:<p className="comparison-empty">{text.empty}</p>}
  </section>
}
