"use client";
import { useState, useEffect } from "react";
import {Search, Plus, Minus, RotateCcw, ChevronDown} from "lucide-react";
import "./experience.css";

import {type State,data,regions,stateName,placeQuery,towns,normal,whereIn} from './places'
import {historyPrices} from './historical'
type Feature = {name:string, x:number,y:number,path:string};
const survey="https://www.health.gov.ng/wp-content/uploads/2025/10/NDHS-2024-Final-Report_Disseminated17102025.pdf#page=66";
const nlng="https://www.nlng.com/business/domestic-lpg-supply";
const ports="https://nigerianports.gov.ng/";
const gateways:Record<string,string>={
 Lagos:"Apapa, Tin Can Island and Lekki serve the Lagos coastline. NLNG identifies Lagos as one of the states where its approved terminals receive domestic butane.",
 Rivers:"Bonny Island hosts NLNG’s production complex. Rivers State also has approved receiving terminals in NLNG’s domestic LPG scheme. The wider port network includes Onne and the Rivers Port Complex.",
 Delta:"Warri is a gateway to the Delta Ports network. Buyers should check which terminals can handle the cargo they need before planning a shipment.",
 "Cross River":"The Calabar Port Complex serves the eastern region. Buyers planning a delivery should ask which receiving terminal and inland transport legs a quote covers."
};
const resources:Record<string,Record<string,string>>={
 ports:gateways,
 production:{Rivers:"The NLNG complex on Bonny Island produces LPG. In the domestic programme, butane travels by ship from Bonny to receiving terminals."},
 storage:{Lagos:"Apapa is home to third-party LPG storage, including NIPCO’s depot. Ask about product compatibility, available tank space, handling fees and loading windows separately.",Rivers:"NLNG lists Rivers as a receiving state for its domestic scheme. Check with an individual terminal for tank space, throughput terms and road loading."},
 industry:{FCT:"Abuja Industrial Park FTZ and Abuja Technology Village are listed for activities including manufacturing.",Lagos:"Alaro City’s listed specialities include manufacturing and assembly.","Akwa Ibom":"ALSCON Export Processing Zone appears in the free zone register.",Rivers:"Bundu Free Zone is among the zones listed for Rivers.",Delta:"AHL Energy Free Trade Zone is listed in Delta.","Cross River":"Calabar Free Port’s listed activities include port services and warehousing."}
}
const labels:Record<string,string>={cooking:"Clean cooking",prices:"Refill prices",production:"Production",storage:"Storage",ports:"Port network",routes:"Freight routes",industry:"Industry",access:"Access gaps"}
const priceSource="https://microdata.nigerianstat.gov.ng/index.php/catalog/160/download/1266/LPG_June_2025_Report.pdf#page=12"
const currency=(v:number)=>'₦'+v.toLocaleString("en-NG",{maximumFractionDigits:2,minimumFractionDigits:2})
const caption=(s:string,layer:string)=>{
 const d=pick(s)
 if(layer==='prices')return historyPrices[s]?currency(historyPrices[s][2]):'No figure'
 if(layer==='cooking'||layer==='access')return (layer==='cooking'?d.share:d.solids).toFixed(1)+'%'
 return ''
}
function mapFill(d:State,layer:string,origin:string){
 if(resources[layer])return resources[layer][d.name]?bands[3]:'#123644'
 if(layer==='routes')return d.name===origin?bands[4]:bands[0]
 if(layer==='prices'){
 const v=historyPrices[d.name]?.[2];return !v?'#405864':bands[v<20000?0:v<21000?1:v<22000?2:v<23000?3:4]
 }
 return bands[band(layer==='access'?d.solids:d.share)]
}
const labelled=["Sokoto","Kano","Borno","Niger","Kaduna","FCT","Oyo","Taraba","Plateau","Lagos","Benue","Rivers"];
const bands=["#154452","#146077","#168789","#53bcae","#ade7ce"];
const legend=["Under 10%","10–24.9%","25–49.9%","50–74.9%","75%+"];
const nameOf=(s:string)=>s;
const pick=(s:string)=>data.find(d=>d.name===s)!;
function band(x:number){return x>=75?4:x>=50?3:x>=25?2:x>=10?1:0}

export function Atlas(){
 const [map,setMap]=useState<Feature[]>([]),[failed,setFailed]=useState(false)
 const [active,setActive]=useState("Lagos"),[city,setCity]=useState(''),[hover,setHover]=useState(''),[query,setQuery]=useState(''),[zone,setZone]=useState('')
 const [layer,setLayer]=useState('cooking'),[origin,setOrigin]=useState("Rivers"),[scale,setScale]=useState(1),[other,setOther]=useState('Nigeria')
 useEffect(()=>{
  const p=new URLSearchParams(window.location.search),key=p.get('layer')||'cooking',l=Object.hasOwn(labels,key)?key:'cooking'
  const state=stateName(p.get("state")||'')
  setLayer(l);setActive(state||Object.keys(resources[l]||{})[0]||'Lagos')
  setCity(placeQuery(state,p.get('city')||'').get('city')||'')
  const abort=new AbortController()
  fetch("/experience/states.json",{signal:abort.signal}).then(r=>r.json()).then(result=>{if(!Array.isArray(result)||result.length!==37) throw Error();setMap(result)}).catch(()=>{if(!abort.signal.aborted)setFailed(true)})
  return ()=>abort.abort()
 },[])
 const location=pick(active),resource=resources[layer],port=layer==='ports'
 const shown=(d:State)=>!zone||d.region===zone
 const filtered=data.filter(shown)
 const matches=filtered.filter(d=>normal([d.name,d.capital,d.name==="FCT"?"Federal Capital Territory":"",...Object.keys(towns).filter(k=>towns[k]===d.name)].join(" ")).includes(normal(query)))
 const feature=(name:string)=>map.find(item=>item.name===name)
 const selected=feature(active),start=feature(origin)
 const w=806/scale,h=660/scale
 const x=scale===1?-31:Math.max(-31,Math.min(775-w,(selected?.x??372)-w/2))
 const y=scale===1?-28:Math.max(-28,Math.min(632-h,(selected?.y??302)-h/2))
 const tip=feature(hover),url=placeQuery(active,city)
 function choose(name:string,town='',l=layer){
   setQuery("");setActive(name);setHover("");setCity(town)
   if(other===name)setOther('Nigeria')
   const p=placeQuery(name,town);p.set('layer',l);window.history.replaceState(null,'','?'+p)
 }
 function match(name:string){
  const place=whereIn(query)
  choose(name,place.state===name?place.city:'')
 }
 function mode(next:string){
  setLayer(next);setZone("");setScale(1)
  const locations=resources[next],name=locations&&!locations[active]?Object.keys(locations)[0]:active
  choose(name,name===active?city:'',next)
 }
 const prices=historyPrices[active],reference=other==='Nigeria'?21010.56:historyPrices[other]?.[2]
 const share=layer==='access'?location.solids:location.share
 const benchmark=other==='Nigeria'?(layer==='access'?null:21.8):layer==='access'?pick(other).solids:pick(other).share
 const photoLabels=layer==='prices'?['Under ₦20k','₦20k to <21k','₦21k to <22k','₦22k to <23k','₦23k+','No data']:legend
 const comparison=<label className="hx-select"><select aria-label="Compare with" value={other} onChange={e=>setOther(e.target.value)}><option value="Nigeria">{layer==='access'?'Compare with a state':'Compare with Nigeria'}</option>{data.filter(d=>d.name!==active).map(d=><option key={d.name} value={d.name}>Compare with {d.name}</option>)}</select><ChevronDown size={17}/></label>
 return <section className="hx-atlas hx-exp" aria-label="Nigerian markets">
 <div className="hx-wrap">
 <div className="hx-at-tabs" role="group" aria-label="Choose map layer">
 {Object.entries(labels).map(([id,name])=><button key={id} type="button" aria-pressed={layer===id} onClick={()=>mode(id)}>{name}</button>)}
 </div>
 <div className="hx-at-top">
 <div className="hx-at-find">
 <div className="hx-search">
 <Search size={19} aria-hidden/><input aria-label="Find a state or city" type="search" placeholder="Find a state or city" value={query} maxLength={80} onChange={e=>setQuery(e.target.value)}
 onKeyDown={e=>{if(e.key==="Enter"&&matches.length)match(matches[0].name);if(e.key==="Escape")setQuery("")}}/>
 {query&&<div className="hx-results" onKeyDown={e=>{if(e.key==="Escape")setQuery("")}}>{matches.length?matches.map(item=><button key={item.name} onClick={()=>match(item.name)}>{item.name} <span>{whereIn(query).state===item.name&&whereIn(query).city||item.capital}</span></button>):<p>No matches. Try a state name or a different region.</p>}</div>}
 </div>
 <label className="hx-select"><select value={zone} aria-label="Filter by region" onChange={e=>{const z=e.target.value;setZone(z);if(z&&location.region!==z)choose(data.find(d=>d.region===z)!.name);setScale(1)}}>
 <option value="">All regions</option>{regions.map(z=><option key={z}>{z}</option>)}</select><ChevronDown size={17} aria-hidden/></label>
 </div>
 {layer==='routes'?<label className="hx-select"><select aria-label="Choose starting state" value={origin} onChange={e=>setOrigin(e.target.value)}>{['Lagos','Rivers'].map(v=><option key={v} value={v}>From {v}</option>)}</select><ChevronDown size={17}/></label>:!resource?comparison:<span>{Object.keys(resource).length} selected {Object.keys(resource).length===1?'location':'locations'}</span>}
 </div>
 <div className="hx-at-body">
 <div className={"hx-at-main"+(port?" hx-ports":"")}>
 <div className="hx-at-plot">
        {map.length>0?<svg viewBox={[x,y,w,h].join(" ")} aria-hidden="true" className="hx-ng">
         {map.slice().sort((a,b)=>Number(a.name===active)-Number(b.name===active)).map(item=>{
          const d=pick(item.name), selected=d.name===active;
          return <path key={d.name} d={item.path} opacity={shown(d)?1:.52} fill={mapFill(d,layer,origin)}
           style={{pointerEvents:shown(d)?"auto":"none"}} stroke={selected?"#ff9859":hover===d.name?"white":!resource&&d.share>=25?"#14555a":"#76b2b6"} strokeWidth={selected?3:hover===d.name?1.8:.74} vectorEffect="non-scaling-stroke"
           onPointerEnter={e=>{if(e.pointerType==="mouse")setHover(d.name)}} onPointerLeave={()=>setHover("")}
           onClick={()=>choose(d.name)}/>
         })}
         <g pointerEvents="none">
          {layer==='routes'&&selected&&start&&active!==origin&&<path d={'M'+start.x+' '+start.y+' Q'+((start.x+selected.x)/2+75)+' '+((start.y+selected.y)/2)+' '+selected.x+' '+selected.y} stroke="#ffbc80" strokeWidth={3/scale} fill="none" strokeDasharray="7 5"/>}
         {map.filter(d=>d.name===active||(resource?resource[d.name]:layer==="routes"?d.name===origin:labelled.includes(d.name))).map(({name,x:ax,y:ay})=>{
            const current=name===active;
            if(!current&&!shown(pick(name)))return null;
            let dx=0,dy=-12;
            if(name==="Lagos"){dy=34;dx=-6}
            if(name==="Rivers"){dy=43;dx=25}
            if(name==="Delta"){dx=-45;dy=27}
            if(name==="Cross River"){dx=63;dy=23}
            if(current){dy=ay>300?-17:30;dx=0}
            const fontsize=(name===active?20:16)/Math.pow(scale,.55);
            return <g key={name} className={current?"hx-pin":"hx-other-pin"}>
             {Boolean(dx||dy>34)&&<path d={`M${ax} ${ay} l${dx} ${dy-10}`} fill="none" stroke="#88b5bb" strokeWidth={1.4}/>}
             <circle cx={ax} cy={ay} r={(current?7:4)/Math.sqrt(scale)} fill={current?"#ffa266":"#f5fff9"} stroke="#072939" strokeWidth={1.5}/>
             {!current&&<text x={ax+dx} y={ay+dy} textAnchor="middle" stroke="#082734" strokeWidth={3/Math.sqrt(scale)} fill="#effefb" fontWeight="500" fontSize={fontsize} paintOrder="stroke">{name}</text>}
            </g>})}
          {selected&&(()=>{const f=tip||selected; const label=[f.name,caption(f.name,layer)].filter(Boolean).join("  "); const len=(label.length*11+24)/Math.pow(scale,.6);
            return <g className="hx-value" transform={`translate(${Math.min(x+w-len/2-4,Math.max(x+len/2+4,f.x))} ${Math.max(y+26,Math.min(y+h-30,f.name==="Lagos"?f.y+54/Math.sqrt(scale):f.y-34/Math.sqrt(scale)))}) scale(${1/Math.pow(scale,.6)})`}>
             <rect x={-(label.length*11+24)/2} y="-19" width={label.length*11+24} height="37" rx="4" fill="#ffac72"/>
             <text y="6" fontSize="19" fill="#05232d" fontWeight="600" textAnchor="middle">{label}</text></g>})()}
         </g>
        </svg>:<p>{failed?"The map could not load. Choose a location from the list to view the data.":"Loading map…"}</p>}
        {!!map.length&&<div className="hx-zoom">
          <button aria-label="Zoom in on selection" disabled={scale>=3} onClick={()=>setScale(Math.min(3,scale+.75))}><Plus/></button>
          <button aria-label="Zoom out" disabled={scale<=1} onClick={()=>setScale(Math.max(1,scale-.75))}><Minus/></button>
          <button aria-label="Reset map view" onClick={()=>setScale(1)}><RotateCcw size={17}/></button>
        </div>}
      </div>

 <p className="hx-mobile-value">{active} {caption(active,layer)}</p>
 <div className="hx-legend">
 {resource||layer==='routes'?<><span><i style={{background:bands[layer==='routes'?4:3]}}/>{resource?"Examples in this layer":"Starting state"}</span><span><i style={{background:"#ff9859"}}/>Selected state</span></>:photoLabels.map((l,i)=><span key={l}><i style={{background:bands[i]||'#405864'}}/>{l}</span>)}
 </div>
 </div>
 <div className="hx-at-side">
 <label className="hx-select hx-choose"><select value={active} onChange={e=>choose(e.target.value)} aria-label="Choose a state or territory">
 {filtered.map(d=><option key={d.name} value={d.name}>{d.name}</option>)}</select><ChevronDown size={25} aria-hidden/></label>
 <div aria-live="polite" aria-atomic>
 <p className="hx-loc">{location.region} · {city||location.capital}</p>
 {resource?<><h3>{labels[layer]}</h3><p>{resource[active]||'No example selected for this state. Coverage is illustrative and incomplete.'}</p>
 {layer==='industry'&&<p>Industrial clusters can guide buyer research. Confirm fuel type, equipment and volumes with each business.</p>}
 <div className="examples">{Object.keys(resource).map(name=><button key={name} onClick={()=>{setZone('');choose(name)}}>{name}</button>)}</div></>:layer==='routes'?<><h3>{origin} to {city||active}</h3><p>{origin===active?'For a local load, confirm the actual distance from terminal to plant.':'The line links two states for planning. It does not trace roads or indicate a Hyson service.'}</p><p>Ask a haulier for the billable kilometres, return leg and waiting fees. Use the calculator’s distance option to compare the full charge.</p><a href="/journey?stage=road" className="hx-link">Explore road freight in 3D</a></>:layer==='prices'?<>
 <p>June 2025 · 12.5 kg retail refill</p>
 {prices?<><h3>{currency(prices[2])}</h3><p>May 2025 · {currency(prices[1])}<br/>June 2024 · {currency(prices[0])}</p><p>{other} in June 2025<br/>{reference?currency(reference):'No comparable figure'}</p></>:<p>The source repeats Taraba in the North West table. We have withheld the unclear Kebbi value.</p>}
 <p>Historical retail averages. These are neither current prices nor wholesale offers.</p></>:<>
 <p className="hx-big">{share.toFixed(1)}%</p>
 <p>of residents in households that cook relied mainly on {layer==='access'?'solid fuels':'clean cooking fuels or technologies'} in the 2024 survey.</p>
 <div className="hx-bars">{[[active,share],[other,benchmark]].filter(([,v])=>v!==null).map(([label,v])=><div key={label}><p>{label} <b>{Number(v).toFixed(1)}%</b></p><span><i style={{width:v+"%"}}/></span></div>)}</div>
 <p>{layer==='access'?'Explore refill affordability and transport gaps locally before estimating demand.':'Clean cooking includes LPG and other fuels. This share does not measure LPG sales.'}</p>
 </>}
 </div>
 <div className="market-links"><a className="hx-link" href={'/calculator?'+url}>Compare costs for {city||active}</a><a className="hx-link" href={'/contact/supply?'+url}>Discuss bulk LPG supply</a>{resource&&<a href="/contact/partnership" className="hx-link">Discuss a partnership</a>}</div>
 </div>
 </div>
 <div className="hx-notes">
 <p>{layer==='industry'?<>Selected examples from <a href="https://nepza.gov.ng/free-zones/operational-zones/">NEPZA’s free zone directory</a>. No fuel purchases are implied.</>:resource||layer==='routes'?<>Sources include <a href={ports}>Nigerian Ports Authority</a>, <a href={nlng}>NLNG’s domestic LPG scheme</a> and <a href="https://www.nipcoplc.com/lpg-division.html">NIPCO</a>. Locations are shown at state level. Freight links are illustrative only.</>:layer==='prices'?<>Source — <a href={priceSource}>NBS LPG Price Watch, June 2025, page 12</a>. FCT uses the row labelled Abuja. The duplicate Taraba row in the North West is excluded.</>:<>Source — <a href={survey}>Nigeria Demographic and Health Survey 2024, table 2.4</a>. Clean cooking includes LPG, natural gas, biogas, electricity, solar and alcohol fuels. Solid fuels are a separate survey category. For households using gas stoves, see the <a href={survey.split("#")[0]+"#page=54"}>urban and rural breakdown</a>.</>} Map entries do not establish Hyson coverage, capacity or ownership.</p>
 <p>State boundaries adapted from <a href="https://mapsvg.com/maps/nigeria">MapSVG</a> via <a href="https://www.npmjs.com/package/@svg-maps/nigeria">SVG Maps</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Labels and colours added.</p>
 </div></div></section>
}
