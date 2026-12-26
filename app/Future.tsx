'use client'
import {useEffect,useState} from 'react'
import {ArrowUpRight,ChevronDown,Sun,Moon,CloudRain} from 'lucide-react'
import GridScene from './GridScene'
import Ecosystem from './Ecosystem'
import './future.css'

import {pillars} from './pillars'

const phases=[
 ['Before launch','Clear the way to trade','Confirm ownership, resolve historical obligations and bring audits and tax records up to date. Separate the businesses, their accounts and their contracts before committing stock capital.'],
 ['First 90 days','Test the first deliveries','Ask former customers what they would buy. Check permits, loading access and written storage terms. On authorised trial loads, record every cost and how long it takes to collect payment.'],
 ['Months 4–12','Test the tools in the field','Keep checking delivery costs through month six. If trading proves profitable, aim to test Verify and IQ on real truck movements by month nine. Assess three possible power sites, measure daytime demand and check eligibility for project funding.'],
 ['Years 2–3','Prove the four-site pilot','Secure customer commitments, engineering quotes, approvals and finance before construction. Test shared coastal cargoes, evaluate Verify with other operators and assess demand for IQ. Use conventional payments wherever they meet the project’s needs.'],
 ['Years 4–6','Expand where the evidence supports it','Industrial propane and a 10–15 MW power portfolio are longer-term ambitions. Growth depends on reliability, customer demand, affordable tariffs and debt payments. Strong results in Nigeria could open the way to other West African markets.'],
 ['Year 10 onwards','Decide whether to build a terminal','A dedicated coastal LPG terminal would need sustained demand, long-term finance and infrastructure partners. Shared storage remains the practical option if those conditions are missing.']
]
const periods=[
 {label:'Daylight',Icon:Sun,headline:'Solar runs the day shift.',detail:'Panels would power equipment such as mills and cold rooms. Surplus electricity would charge the batteries for the evening.'},
 {label:'Evening',Icon:Moon,headline:'Stored sunlight takes over.',detail:'As solar output falls, batteries would meet the evening peak and lighter overnight demand. Operators could keep a reserve for unexpected loads.'},
 {label:'Cloudy spell',Icon:CloudRain,headline:'LPG covers the shortfall.',detail:'After prolonged cloud cover, or when a heavy motor starts, the generators could support the load. Tank readings would help the team plan the next fuel delivery.'}
]
const specs=[
 ['Solar capacity','250 kWp','1 MWp'],['Battery storage','500 kWh','2 MWh'],['LPG backup','~120 kW','~480 kW'],['Prepaid meters','400–600','1,600–2,400']
]

function Pilot(){
 const [period,choose]=useState(0),[all,toggle]=useState(false)
 return <section className="fp-pilot" id="pilot" aria-labelledby="pilot-heading">
  <div className="wrap">
   <div className="tag">The proposed four-site pilot</div>
   <h2 id="pilot-heading">A day on the mini‑grid<span>.</span></h2>
   <div className="fp-demo">
    <div className="fp-map"><GridScene mode={period}/></div>
    <div className="fp-explain">
     <div className="fp-switch" role="group" aria-label="Power conditions">
      {periods.map(({label,Icon},i)=><button key={label} aria-pressed={period===i} onClick={()=>choose(i)}><Icon aria-hidden size={18}/>{label}</button>)}
     </div>
     <div aria-live="polite" aria-atomic="true"><h3>{periods[period].headline}</h3><p>{periods[period].detail}</p></div>
     <div className="fp-mix">
      <div><strong>75%</strong> Solar and storage</div><div><strong>25%</strong> LPG backup</div>
     </div>
     <small>Illustrative annual energy mix across all conditions. Actual use would depend on the weather and local demand.</small>
    </div>
   </div>
   <div className="fp-spec">
    <h3>Inside the pilot</h3>
    <div className="fp-switch" role="group" aria-label="Compare pilot scale">
     {['One site','All four sites'].map((label,i)=><button key={label} aria-pressed={all===!!i} onClick={()=>toggle(!!i)}>{label}</button>)}
    </div>
   </div>
   <div aria-live="polite" aria-atomic="true">
    <dl className="fp-figures">{specs.map(([label,site,four])=><div key={label}><dt>{label}</dt><dd>{all?four:site}</dd></div>)}</dl>
    <p className="fp-caption">{all?'These totals combine four local mini-grids, each with two generators, a five-tonne LPG tank and its own network of prepaid meters.':'Each site would pair a lithium iron phosphate battery with two 75 kVA generators and a five-tonne LPG tank. Smart meters would report every 15 minutes.'}</p>
   </div>
  </div>
 </section>
}

function PillarImage({index}:{index:number}){
 const {id}=pillars[index]
 const width=index<2?1360:index===2?1050:1200
 const src='/images/pillars/'+id
 return <img key={id} src={src+'.webp'}
  srcSet={src+'-sm.webp '+(index<3?680:640)+'w, '+src+'.webp '+width+'w'}
  sizes={index<2?'(max-width: 760px) 89vw, (min-width: 1780px) 780px, 44vw':'(max-width: 760px) 89vw, (min-width: 1780px) 516px, 30vw'}
  width={width} height={index<2?907:index===2?700:1200} alt=""
  loading="lazy" decoding="async"/>
}

function PillarGallery(){
 useEffect(()=>{
   // Legacy gallery fragments also appear in saved links and older chat answers.
   function route(){
    const id=window.location.hash.slice(1)
    if(pillars.some(p=>p.id===id)){window.location.replace('/future/'+id);return}
    if(['ecosystem','pillars','pilot','roadmap'].includes(id)){
     requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'instant'}))
    }
   }
   route()
   window.addEventListener('hashchange',route)
   return ()=>window.removeEventListener('hashchange',route)
 },[])
 return <section className="wrap fp-gallery" id="pillars" aria-labelledby="pillars-title">
  <div className="fp-overview">
   <div>
    <div className="tag">The group plan</div>
    <h2 id="pillars-title">Three businesses<span>.</span><br/>Five pillars<span>.</span></h2>
   </div>
   <div>
    <p>Hyson Energy Trading would supply the fuel. Hyson Power would develop local mini-grids. Hyson Digital would build three tools to verify work, trace payments and forecast demand.</p>
    <p>Each business would have separate funding. All five proposals depend on approval and testing.</p>
   </div>
  </div>
  <div className="fp-mosaic">
   {pillars.map(({name,id,purpose},i)=><h3 key={id} id={id} data-pillar={id}>
    <a href={'/future/'+id}>
     <PillarImage index={i}/>
     <span className="fp-no" aria-hidden>0{i+1}</span>
     <span className="fp-label"><span>{name}</span><small>{purpose}</small></span>
     <span className="fp-more" aria-hidden><ArrowUpRight strokeWidth={1.6}/></span>
    </a>
   </h3>)}
  </div>
 </section>
}

function Strategy(){
 return <>
  <section className="fp-hero">
   <picture><source media="(max-width: 720px)" srcSet="/images/future-sm.webp"/><img alt="" src="/images/future.webp" fetchPriority="high" width="1942" height="809"/></picture>
   <div className="wrap fp-hero-in">
    <div className="tag">Our direction</div>
    <h1>The future<br/>of Hyson<span>.</span></h1>
    <p>Our plan starts with a return to bulk LPG trading in Nigeria. That gas could back up solar power and keep local businesses running after sunset.</p>
   </div>
   <nav aria-label="On this page" className="fp-bar"><div className="wrap">
    {['3D ecosystem','Five pillars','Mini-grid pilot','Roadmap'].map((title,i)=><a key={title} href={'#'+['ecosystem','pillars','pilot','roadmap'][i]}><span>0{i+1}</span>{title}<ChevronDown aria-hidden size={16}/></a>)}
   </div></nav>
  </section>
  <Ecosystem/>
  <PillarGallery/>
  <Pilot/>
  <section className="wrap fp-path" id="roadmap" aria-labelledby="roadmap-title">
   <div>
    <div className="tag">Proposed roadmap</div>
    <h2 id="roadmap-title">What happens next<span>?</span></h2>
    <p>Each step depends on results from the previous one. The timeframes run from a potential restart. No launch date has been set.</p>
    <a className="textlink" href="/heritage">Explore our heritage</a>
   </div>
   <ol>{phases.map(([period,label,text])=><li key={period}><span>{period}</span><h3>{label}</h3><p>{text}</p></li>)}</ol>
  </section>
 </>
}

export default function Future(){
 return <div className="future"><Strategy/></div>
}
