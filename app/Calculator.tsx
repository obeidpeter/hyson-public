'use client'
import {useState,useEffect} from 'react'
import {Download,RotateCcw} from 'lucide-react'
import {example,clearQuote,compare,naira,summary,validLoad,type Quote} from './costs'
import {stateName,placeQuery} from './places'
export default function Calculator(){
 const [q,set]=useState<Quote>(example),[km,mode]=useState(false),[demo,demoMode]=useState(true)
 const [include,carry]=useState(false)
 const [city,town]=useState(''),[region,state]=useState('')
 useEffect(()=>{
  const p=new URLSearchParams(window.location.search), load=p.get('tonnes')||''
  if(validLoad(load)){set({...clearQuote,tonnes:load});demoMode(false);carry(true)}
  const loc=placeQuery(stateName(p.get('state')||''),p.get('city')||'')
  state(loc.get('state')||'');town(loc.get('city')||'')
 },[])
 const a=compare(q,km)
 const url=placeQuery(region,city)
 if(include&&validLoad(q.tonnes))url.set('tonnes',String(+q.tonnes))
 const dest=[city,region].filter(Boolean).join(', ')
 const file=summary(q,km,dest,demo)
 function download(){
   const href=URL.createObjectURL(new Blob([file],{type:"text/plain;charset=utf-8"}))
   const link=document.createElement('a')
   link.download='LPG-cost-comparison.txt'
   link.href=href
   document.body.appendChild(link)
   link.click()
   link.remove()
   setTimeout(()=>URL.revokeObjectURL(href),5000)
 }
 function field(k:keyof Quote,label:string,u:string,free=false){
  const load=k==='tonnes',step=load?.001:.01
  return <label>{label}<span><i>{u}</i><input required aria-label={label} min={free?0:step} step={step} max={load?999999.999:k==='distance'?50000:999999999.99} type="number" inputMode="decimal" value={q[k]} onChange={e=>{set({...q,[k]:e.target.value});if(load)carry(false)}}/></span></label>
 }
 return <section className="wrap costs">
 <div className="controls"><div className="sheet-title"><h2>One load, two offers</h2><button onClick={()=>{set(example);carry(false);mode(false);demoMode(true)}}><RotateCcw size={16}/>Reset example</button></div>
 <p>{demo?'The starting figures are fictional. Replace them with your own, or ': 'Your figures stay in this browser. '}<button className="textlink" onClick={()=>{set(clearQuote);carry(false);mode(false);demoMode(false)}}>Clear figures</button></p>
 {field('tonnes','Load size','tonnes')}
 <fieldset><legend>Collect from the depot</legend>
 {field('depot','Depot price','₦ / kg')}
 <div className="swap" role="group" aria-label="Freight calculation"><button aria-pressed={!km} onClick={()=>mode(false)}>Per trip</button><button aria-pressed={km} onClick={()=>mode(true)}>By distance</button></div>
 <div className="costline">{km?<>{field('distance','Total billable distance','km')}{field('rate','Haulier’s rate','₦ / km')}</>:field('freight','Haulage per load','₦',true)}{field('extra','Other collection fees','₦',true)}</div>
 </fieldset>
 <fieldset><legend>Delivered to your plant</legend>{field('delivered','Delivered price including all charges','₦ / kg')}</fieldset>
 </div>
 <div className="result"><div aria-live="polite" aria-atomic="true">
 <div className="tag">{dest||'At the plant'}</div>
 {a?<><h2>{a.difference===0?'Both offers cost the same.':<>{a.difference>0?'Collection':'Delivery'} saves <strong>{naira(Math.abs(a.difference))}</strong></>}</h2>
 <p>For {a.kg.toLocaleString('en-NG')} kg, haulage adds {naira(a.transport)}/kg to the depot price.</p>
 <dl><div><dt>Collection</dt><dd>{naira(a.allIn)}/kg<small>{naira(a.collection)} total</small></dd></div>
 <div><dt>Delivery</dt><dd>{naira(+q.delivered)}/kg<small>{naira(a.delivery)} total</small></dd></div></dl>
 <p>{a.breakEven<0?'Even with free transport, delivery costs less.':'The offers are equal at a haulage charge of '+naira(a.breakEven)+'.'}</p></>:<><h2>Complete both offers</h2><p>Enter a positive load and unit prices. Use up to three decimals for tonnes and two for prices. Enter zero for any charges that don’t apply.</p></>}
 </div>
 {file&&<><button className="download" onClick={download}><Download size={18}/>Download comparison</button><details className="plain"><summary>View or copy text summary</summary><textarea rows={9} aria-label="Comparison text" readOnly value={file} onFocus={e=>e.target.select()}/></details></>}
 {validLoad(q.tonnes)&&<label className="carry"><input type="checkbox" checked={include} onChange={e=>carry(e.target.checked)}/>Include {q.tonnes} tonnes in my enquiry</label>}
 <a className="pill warm" href={'/contact/supply?'+url}>Start a supply enquiry</a>
 <small>Only your chosen location and optional load size carry over. This calculation is for planning only. It is not a Hyson quotation.</small></div>
 <div className="math"><h3>How to compare fairly</h3><p>Multiply tonnes by 1,000. Add freight and fees to the depot cost for the whole load, then divide by kilograms. Confirm taxes, product specification, destination and validity with both suppliers. Displayed rates are rounded to two decimals.</p><a href="/insights/comparing-bulk-lpg-quotes" className="textlink">Read the buyer’s guide</a></div>
 </section>
}
