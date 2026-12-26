'use client'
import {useEffect,useRef,useState} from 'react'
import {Box,ChevronLeft,ChevronRight,Plus,Minus,Eye,EyeOff,ChevronDown} from 'lucide-react'
import {pillars,type PillarId,type Pillar} from './pillars'
import {useImmersive} from './useImmersive'
import {usePillarCamera} from './usePillarCamera'
import {ExpandButton,ViewerControls} from './ViewerControls'
import './pillar.css'
import './exhibit.css'

function Exhibit({p}:{p:Pillar}){
 const {viewer,toggle,full,expand}=useImmersive()
 const {host,orbit,pins,state,step,spin,show,live,lens,moved,focus,fit,zoom,move,autoplay,mark,onKeyDown,gestures}=usePillarCamera(p.id,full)
 const zoomed=lens.zoom>1
 const detail=step>0
 const label=p.name.replace('Hyson','HYSON')
 const hint=zoomed?'Drag to pan. Select the percentage to fit the view.':!live?
    (state==='offline'?'Still view. Select a detail to explore.':'Preparing the 3D model…'):
    spin?'Drag to stop the rotation.':detail?'Drag to rotate. Reset for the whole model.':
    show?'Drag to rotate or select a numbered detail.':'Drag to rotate. Use + or − to zoom.'
 const lastStep=useRef(0)
 useEffect(()=>{
   const changed=step!==lastStep.current
   lastStep.current=step
   if(!step||(!full&&(!changed||window.innerWidth>880)))return
   const row=document.getElementById(p.id+'-part-'+(step-1))?.closest<HTMLElement>('.hp-stop')
   if(full&&row){
     const list=row.parentElement!
     const gap=row.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom
     list.scrollTop=Math.min(list.scrollTop+Math.max(0,gap),row.offsetTop)
     return
   }
   if(row&&row.getBoundingClientRect().bottom>window.innerHeight-parseFloat(getComputedStyle(row).scrollMarginBottom)){
     row.scrollIntoView({block:'nearest',inline:'nearest'})
   }
 },[step,p.id,full])
 function hotspot(i:number){
   focus(i+1)
   requestAnimationFrame(()=>document.getElementById(p.id+'-part-'+i)?.focus({preventScroll:true}))
 }
 return <section className="hp-exhibit" id="model" aria-label={label+' interactive model'}>
  <div ref={viewer} className="hp-view" data-full={full} data-detail={detail}
   role={full?'dialog':undefined} aria-modal={full||undefined} aria-label={full?label+' in 3D':undefined} onKeyDown={onKeyDown}>
   <div className="hp-text">
    <div className="tag"><Box aria-hidden size={17}/>Interactive 3D</div>
    <h2 id="model-title">{p.heading.replace(/\?$/,'')}<span>{p.heading.endsWith('?')?'?':'.'}</span></h2>
    <p>{p.intro}</p>
   </div>
   <div className="hp-stage">
    <div className="hp-bar">
     <div className="hp-caption">{full?<><strong>{label}<span>.</span></strong><span className="hp-sub">{p.model}</span></>:<><Box aria-hidden size={18}/>{p.model}</>}</div>
     <div className="hp-tools">
      {live&&<button className="hp-hide" aria-label={show?'Hide markers':'Show markers'} title={show?'Hide markers':'Show markers'} hidden={detail||spin} onClick={()=>mark(!show)}>
        {show?<EyeOff size={19} aria-hidden/>:<Eye size={19} aria-hidden/>}</button>}
      <ExpandButton toggle={toggle} expand={expand} full={full}/>
     </div>
    </div>
    <div className="hp-orbit" ref={orbit} data-zoomed={zoomed} {...gestures}>
     {!live&&<img src={'/models/'+p.id+'-'+step+'.webp'} alt="" width={958} height={660} draggable={false}
       style={{transform:'translate('+(-lens.x*lens.zoom*100)+'%, '+(-lens.y*lens.zoom*100)+'%) scale('+lens.zoom+')'}}/>}
     <canvas ref={host} tabIndex={0} role="img" aria-label={p.model+'. Drag or use the arrow keys to rotate. Use plus or minus to zoom, drag to pan when zoomed in and Home to reset.'}
      style={{opacity:live?1:0}}/>
     <div hidden={!live||!show||spin||detail}>{p.stops.map(([title],i)=><button className="hp-pin" key={title}
       ref={v=>{pins.current[i]=v}} aria-label={'Inspect '+title.toLowerCase()} onClick={e=>{if(!moved.current||e.detail===0)hotspot(i)}} title={title}>{i+1}</button>)}</div>
    </div>
    <div className="hp-base">
     <ViewerControls name="3D controls" scale={lens.zoom} zoom={zoom} fit={fit} turn={live?sign=>move(.34*sign):undefined}
      reset={()=>focus(0)} motion={spin} toggleMotion={live?()=>autoplay(!spin):undefined} kind="rotation"/>
     <div className="hp-note">{hint}</div>
    </div>
   </div>
   <div className="hp-list">
    {full&&<div className="hp-inspect"><span>Model details</span>{detail&&<button onClick={()=>{focus(0);host.current?.focus({preventScroll:true})}}>Overview</button>}</div>}
    {p.stops.map(([name,body],i)=><div className="hp-stop" key={name}>
     <h3><button aria-expanded={step===i+1} id={p.id+'-part-'+i} aria-controls={p.id+'-note-'+i}
      onClick={()=>{if(full&&step===i+1)host.current?.focus({preventScroll:true});focus(step===i+1?0:i+1)}}>
      <span>0{i+1}</span>{name}{step===i+1?<Minus size={19} aria-hidden/>:<Plus size={19} aria-hidden/>}
     </button></h3>
     <p hidden={step!==i+1} id={p.id+'-note-'+i}>{body}</p>
    </div>)}
   </div>
  </div>
 </section>
}

function Example({p}:{p:Pillar}){
 const [caseIndex,choose]=useState(0)
 const [,heading,detail]=p.scenarios[caseIndex]
 return <section className="hp-example" id="example" aria-labelledby="example-title">
  <div className="hp-scene" data-pillar={p.id}><img loading="lazy" alt={'Illustration of '+p.alt} src={'/images/pillars/'+p.id+'.webp'}/></div>
  <div className="hp-cases">
   <div className="tag">{p.example}</div><h2 id="example-title">{p.question.slice(0,-1)}<span>?</span></h2>
   <div className="hp-options" role="group" aria-label={p.example}>
    {p.scenarios.map(([name],i)=><button aria-pressed={caseIndex===i} key={name} onClick={()=>choose(i)}>{name}</button>)}
   </div>
   <div className="hp-answer" aria-live="polite" aria-atomic="true">
    <h3>{heading}</h3><p>{detail}</p>
   </div>
  </div>
 </section>
}

function Checks({p}:{p:Pillar}){
 return <section className="wrap hp-checks" aria-labelledby="checks-title">
  <div>
   <div className="tag">Conditions for launch</div>
   <h2 id="checks-title">{p.condition}<span>.</span></h2>
   <a className="textlink" href={p.more[1]}>{p.more[0]}</a>
  </div>
  <ol>{p.steps.map(([title,text],i)=><li key={title}><span>0{i+1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
 </section>
}

export default function PillarPage({id}:{id:PillarId}){
 const i=pillars.findIndex(p=>p.id===id),p=pillars[i]
 const before=pillars[(i+pillars.length-1)%pillars.length],next=pillars[(i+1)%pillars.length]
 return <div className={'hp-chapter hp-'+id}>
  <section className="hp-cover">
   <picture><source media="(max-width:760px)" srcSet={'/images/future-pages/'+id+'-sm.webp'}/>
    <img width="1850" height="771" fetchPriority="high" src={'/images/future-pages/'+id+'.webp'} alt={'Illustration of '+p.hero}/></picture>
   <div className="wrap hp-title">
    <div className="tag"><a href="/future#pillars">Our future</a><b aria-hidden>/</b>Pillar 0{i+1} of 05</div>
    <h1>{id==='trading'?<>Hyson Energy<br/>Trading</>:p.name}<span>.</span></h1>
    <p>{p.desc}</p>
    <a className="pill warm" href="#model"><Box size={20} aria-hidden/>Explore in 3D</a>
   </div>
  </section>
  <nav className="hp-index" aria-label="Five pillars">
   <div className="wrap">
    {pillars.map((pillar,j)=><a key={pillar.id} href={'/future/'+pillar.id} aria-current={id===pillar.id?'page':undefined}><span>0{j+1}</span>{pillar.short}</a>)}
    <label>View pillar<select aria-label="View pillar" value={id} onChange={e=>location.assign('/future/'+e.currentTarget.value)}>
     {pillars.map((pillar,j)=><option value={pillar.id} key={pillar.id}>0{j+1} · {pillar.name}</option>)}
    </select><ChevronDown size={18} aria-hidden/></label>
   </div>
  </nav>
  <Exhibit key={id} p={p}/>
  <Example p={p}/>
  <Checks p={p}/>
  <nav aria-label="More pillars" className="hp-more"><div className="wrap">
   <a href={'/future/'+before.id}><ChevronLeft size={18} aria-hidden/><span>Previous pillar<strong>{before.name}</strong></span></a>
   <a href="/future#pillars" className="textlink">All five pillars</a>
   <a href={'/future/'+next.id}><span>Next pillar<strong>{next.name}</strong></span><ChevronRight size={18} aria-hidden/></a>
  </div></nav>
 </div>
}
