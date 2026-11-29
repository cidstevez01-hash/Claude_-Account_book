import { useEffect, useMemo, useRef, useState } from 'react'
import type { Category, Entry, Lang } from '../../../../washi-ledger/src/types'
import { catLabel } from '../../../../washi-ledger/src/lib/catalogLabel'
import { formatCurrency } from '../../../../washi-ledger/src/data/currencyDisplay'
import './expandable-summary.css'

interface Props { entries:Entry[]; categories:Category[]; month:Date; currency:string; lang:Lang; title:string; amount:number }

/** Preview only. This replaces the original expense tile; the income tile and trend stay in place. */
export function ExpandableExpenseSummaryPreview({entries,categories,month,currency,lang,title,amount}:Props){
  const [open,setOpen]=useState(false)
  const button=useRef<HTMLButtonElement>(null)
  const key=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`
  const previous=new Date(month.getFullYear(),month.getMonth()-1,1)
  const previousKey=`${previous.getFullYear()}-${String(previous.getMonth()+1).padStart(2,'0')}`
  const rows=useMemo(()=>{
    const totals=new Map<string,{code:string;current:number;previous:number}>()
    for(const entry of entries){
      if(entry.type!=='expense')continue
      const current=entry.date.startsWith(key),prior=entry.date.startsWith(previousKey)
      if(!current&&!prior)continue
      const row=totals.get(entry.catCode)??{code:entry.catCode,current:0,previous:0}
      if(current)row.current+=entry.amount
      if(prior)row.previous+=entry.amount
      totals.set(entry.catCode,row)
    }
    return [...totals.values()].map(row=>({...row,category:categories.find(c=>c.code===row.code)})).sort((a,b)=>b.current-a.current||b.previous-a.previous)
  },[entries,categories,key,previousKey])
  const prior=rows.reduce((sum,row)=>sum+row.previous,0)
  // Hide zero-current categories only in the list; preserve the complete prior-month total.
  const visibleRows=rows.filter(row=>row.current!==0)
  const change=(current:number,previous:number)=>{
    const delta=current-previous,tone=delta>0?'up':delta<0?'down':'flat'
    const value=previous>0?`${Math.abs(delta/previous*100).toFixed(1)}%`:delta===0?'0.0%':lang==='ja'?'新規':'新增'
    return {tone,text:`${tone==='up'?'↑':tone==='down'?'↓':'—'} ${value}`}
  }
  const total=change(amount,prior)
  useEffect(()=>{setOpen(false)},[key])
  useEffect(()=>{
    if(!open)return
    const outside=(event:PointerEvent)=>{const target=event.target as Node;if(!button.current?.contains(target)&&!button.current?.parentElement?.querySelector('[data-expense-details]')?.contains(target))setOpen(false)}
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);button.current?.focus()}}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[open])
  return <>
    <button ref={button} type="button" className="autumn-summary-tile flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-sm text-center expandable-expense-tile" data-expense-summary data-open={open} aria-expanded={open} aria-controls="expense-category-comparison" aria-label={`${title} ${total.text}、${lang==='ja'?'カテゴリ別前月比':'分类支出环比'}`} onClick={()=>setOpen(v=>!v)}>
      <span className="expense-title-line"><span className="text-label-caps font-sans text-on-surface-variant uppercase">{title}</span><span className="expense-total-change" data-tone={total.tone}>{total.text}</span></span>
      <span className="font-serif text-stat-figure font-semibold text-primary expense-summary-amount">{formatCurrency(amount,currency)}</span>
      <i className="expense-disclosure" aria-hidden="true"/>
    </button>
    <div id="expense-category-comparison" className="expense-category-comparison" data-expense-details data-open={open} aria-hidden={!open} inert={!open}>
      {visibleRows.map(row=>{const value=change(row.current,row.previous);return <div key={row.code} className="expense-change-row" data-category={row.code}>
        <span className="expense-change-category"><i aria-hidden="true" style={{background:row.category?.color??'var(--expand-accent)'}}/>{row.category?catLabel(row.category,lang):row.code}</span>
        <span className="expense-change-amount">{formatCurrency(row.current,currency)}</span>
        <span data-tone={value.tone} className="expense-change-value">{value.text}</span>
      </div>})}
      {visibleRows.length===0&&<span className="expense-change-empty">—</span>}
    </div>
  </>
}
