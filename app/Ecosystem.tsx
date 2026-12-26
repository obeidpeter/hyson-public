'use client'
import {useEffect,useRef,useState} from 'react'
import {clamp,frame,home,limit,magnify,maxZoom,minZoom} from './engine/framing.js'
import {useImmersive} from './useImmersive'
import {ExpandButton,ViewerControls} from './ViewerControls'
import {ChevronLeft,ChevronRight,Pause,Play,MoveRight,Box} from 'lucide-react'
import {arc,layout,normalView,stations} from './engine/constellation.js'
import {pillars} from './pillars'
import './ecosystem.css'

const steps=[
 {title:'Trading',detail:'A dispatcher arranges a fuel delivery. The LPG goes to Power for its backup generators. The delivery ticket goes to Verify.'},
 {title:'Verify',detail:'The team checks the ticket against tank readings. Once confirmed, delivery times help IQ estimate how long future trips might take.'},
 {title:'IQ',detail:'With cloud forecast, IQ weighs expected solar output against demand and suggests a battery reserve. A Power operator makes the decision.'},
 {title:'Power',detail:'If solar and batteries fall short, LPG generators keep the cold room running. Meter readings show Chain how much power the site supplied.'},
 {title:'Chain',detail:'Chain matches naira top-ups to meter records and tracks the fuel payment owed to Trading. This helps fund the next delivery.'}
].map((item,i)=>({...item,pillar:pillars.find(p=>p.id===stations[i].id)!}))
type Network={draw:(view:typeof home,windowOnPlane:ReturnType<typeof frame>)=>void,dispose:()=>void}
type Pick=(index:number)=>void
function Route({d,fuel=false,lit}:{d:string,fuel?:boolean,lit:boolean}){
 return <g className={'he-route'+(fuel?' he-fuel':'')+(lit?' he-on':'')}>
  <path className="he-halo" d={d}/>
  <path className="he-track" d={d}/>
  <path pathLength="100" className="he-stream" d={d}/>
  <path pathLength="100" className="he-spark" d={d}/>
 </g>
}

function Orbit({step,pick,visible,full}:{step:number,pick:Pick,visible:boolean,full:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Network|null>(null)
 const scene=useRef<HTMLDivElement>(null)
 const [ready,status]=useState<'waiting'|'live'|'still'>('waiting')
 const [view,pose]=useState(home),position=useRef(home)
 const [size,setSize]=useState({w:1000,h:800}),sizeRef=useRef(size)
 const [motion,animate]=useState(false)
 const [over,hover]=useState(-1)
 const pointers=useRef(new Map<number,{x:number,y:number}>())
 const anchor=useRef({x:0,y:0,distance:0,view:home})
 const moved=useRef(false),animation=useRef(0),queued=useRef(0)
 const zoomTarget=useRef<number|null>(null)
 const live=ready==='live'
 const crop=frame(size,view)
 const zoomed=view.zoom>1
 function draw(next:typeof home){
   engine.current?.draw(next,frame(sizeRef.current,next));pose(next)
 }
 function render(next:typeof home,queue=false){
   position.current=next
   if(!queue){draw(next);return}
   if(!queued.current)queued.current=requestAnimationFrame(()=>{queued.current=0;draw(position.current)})
 }
 function stop(){
   cancelAnimationFrame(animation.current);cancelAnimationFrame(queued.current);queued.current=0
   zoomTarget.current=null
 }
 function glide(end:typeof home,ms=260){
   stop()
   const start=performance.now(),from=position.current
   if(from.zoom!==end.zoom)zoomTarget.current=end.zoom
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){zoomTarget.current=null;render(end);return}
   function tick(now:number){
     const t=clamp((now-start)/ms,0,1),p=t*t*(3-2*t)
     const mix=(a:number,b:number)=>a+(b-a)*p
     render(t===1?end:{yaw:mix(from.yaw,end.yaw),tilt:mix(from.tilt,end.tilt),
       zoom:mix(from.zoom,end.zoom),x:mix(from.x,end.x),y:mix(from.y,end.y)})
     if(t<1)animation.current=requestAnimationFrame(tick)
     else zoomTarget.current=null
   }
   animation.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
  const surface=canvas.current!,target=scene.current!
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const sync=()=>animate(!media.matches)
  sync();media.addEventListener('change',sync)
  let gone=false
  function measure(){
    const w=target.clientWidth,h=target.clientHeight
    if(!w||!h)return
    setSize(sizeRef.current={w,h});draw(position.current)
  }
  const resize=new ResizeObserver(measure)
  resize.observe(target);measure()
  function fail(){
    if(gone)return
    engine.current?.dispose();engine.current=null;stop()
    render({...position.current,yaw:0,tilt:normalView.tilt});status('still')
  }
  const near=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   near.disconnect()
   import('./engine/ecosystem.js').then(({createNetwork})=>{
    if(gone)return
    engine.current=createNetwork(surface,fail)
    if(sizeRef.current.w>sizeRef.current.h*1.4)position.current={...position.current,tilt:.60}
    measure();status('live')
   }).catch(fail)
  },{rootMargin:'370px 0px'})
  near.observe(surface)
  return ()=>{
    gone=true;media.removeEventListener('change',sync)
    stop();near.disconnect();resize.disconnect();engine.current?.dispose();engine.current=null
  }
 },[])
 useEffect(()=>{
   const el=scene.current!
   const wheel=(event:WheelEvent)=>{
     // Never trap someone scrolling the article. In-page wheel zoom is
     // available with a trackpad pinch or when the view has been focused.
     if(!full&&!event.ctrlKey&&!el.contains(document.activeElement))return
     if(!event.deltaY)return
     const amount=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?300:1)
     const v=position.current
     const z=clamp(v.zoom*Math.exp(-clamp(amount*(event.ctrlKey ? .009 : .00165),-.25,.25)),minZoom,maxZoom)
     if(!full&&!event.ctrlKey&&v.zoom===z)return
     event.preventDefault();stop()
     const r=el.getBoundingClientRect()
     render(magnify(v,z,frame(sizeRef.current,v).scale,event.clientX-r.left-r.width/2,event.clientY-r.top-r.height/2),true)
   }
   el.addEventListener('wheel',wheel,{passive:false})
   return ()=>el.removeEventListener('wheel',wheel)
 },[full])
 function focusOn(i:number,v:typeof home){
   const {cx,cy}=layout(v).anchors[i]
   return limit({...v,x:cx-500,y:cy-440})
 }
 useEffect(()=>{
   const v=position.current
   if(step>=0&&v.zoom>1)glide(focusOn(step,v),380)
   if(step<0&&v.zoom>1)glide({...v,x:0,y:0,zoom:1})
 },[step])
 function zoom(delta:number){
   const v=position.current,z=clamp(Math.round(((zoomTarget.current??v.zoom)+delta)*100)/100,minZoom,maxZoom)
   const next=limit({...v,zoom:z})
   glide(step>=0&&z>1?focusOn(step,next):next)
 }
 function reset(){
   const {w,h}=sizeRef.current
   const yaw=position.current.yaw
   glide({...home,yaw:yaw-Math.atan2(Math.sin(yaw),Math.cos(yaw)),tilt:live&&w>h*1.4 ? .60 : home.tilt},390)
 }
 function turn(yaw:number,tilt=0){
   if(!live)return
   const v=position.current
   glide(limit({...v,yaw:v.yaw+yaw,tilt:v.tilt+tilt}),450)
 }
 function handleKey(e:KeyboardEvent){
  if(e.altKey||e.ctrlKey||e.metaKey)return
  switch(e.key){
    case '+':case '=':zoom(.25);break
    case '-':case '_':zoom(-.25);break
    case 'ArrowLeft':turn(-arc);break
    case 'ArrowRight':turn(arc);break
    case 'ArrowUp':turn(0,.1);break
    case 'ArrowDown':turn(0,-.1);break
    case 'Home':case '0':reset();break
    default:return
  }
  e.preventDefault()
 }
 function point(){
   const [a,b]=pointers.current.values()
   if(!b)return {...a,distance:0}
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function drop(e:React.PointerEvent){
   if(!pointers.current.delete(e.pointerId))return
   if(pointers.current.size)anchor.current={...point(),view:position.current}
 }
 useEffect(()=>{
   // Keyboard shortcuts also work immediately after entering full screen.
   const visual=scene.current!.parentElement!
   const root=full?visual.parentElement!:visual
   root.addEventListener('keydown',handleKey)
   return ()=>root.removeEventListener('keydown',handleKey)
 },[full,live,step])
 const {anchors,centre,rings,fuel}=layout(view)
 const highlight=step<0?over:step
 return <div className="he-visual" data-moving={visible&&motion} data-live={live} data-zoomed={zoomed}>
  <div className="he-scene" ref={scene}
   onPointerDown={e=>{
    if(e.button!==0||pointers.current.size>=2)return
    stop();hover(-1)
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
    anchor.current={...point(),view:position.current}
    moved.current=pointers.current.size>1
    ;(e.target as Element).setPointerCapture(e.pointerId)
   }}
   onPointerMove={e=>{
    if(!pointers.current.has(e.pointerId))return
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const start=anchor.current,now=point(),v=start.view
    const dx=now.x-start.x,dy=now.y-start.y
    if(!moved.current&&Math.hypot(dx,dy)<5)return
    moved.current=true
    const scale=frame(sizeRef.current,v).scale
    if(start.distance){
      const r=e.currentTarget.getBoundingClientRect()
      render(magnify(v,v.zoom*now.distance/start.distance,scale,start.x-r.left-r.width/2,start.y-r.top-r.height/2,dx,dy),true)
    }else if(v.zoom>1&&!e.shiftKey){
      render(limit({...v,x:v.x-dx/scale,y:v.y-dy/scale}),true)
    }else if(live){
      render(limit({...v,yaw:v.yaw-dx*5.2/e.currentTarget.offsetWidth,tilt:v.tilt+dy*.003}),true)
    }
   }}
   onPointerUp={drop} onLostPointerCapture={drop} onPointerCancel={drop}>
   <svg className="he-tracks" aria-hidden="true" viewBox={[crop.left,crop.top,crop.width,crop.height].join(' ')} preserveAspectRatio="none" fill="none">
    <defs>
     <radialGradient id="he-shadow"><stop stopColor="#00121c" stopOpacity=".9"/><stop offset="1" stopColor="#00121c" stopOpacity="0"/></radialGradient>
     <radialGradient id="he-aqua"><stop stopColor="#37e1db" stopOpacity=".53"/><stop offset="1" stopColor="#04bfca" stopOpacity="0"/></radialGradient>
     <radialGradient id="he-amber"><stop stopColor="#ffb064" stopOpacity=".92"/><stop offset="1" stopColor="#ff6200" stopOpacity="0"/></radialGradient>
    </defs>
    <g stroke="#63c3d6" strokeOpacity=".24" strokeWidth="1.4">
     {rings.map((d,i)=><path key={i} d={d} strokeDasharray={i===6?'1 8':i===1?'2 5':i===2?'1 7.5':undefined} strokeWidth={i===6?9:i===1?5:1} opacity={i===7?.52:1}/>)}
     {anchors.map(a=><path key={a.id} d={a.spoke} strokeOpacity=".43" strokeDasharray="4 7"/>)}
    </g>
    <ellipse cx={centre[0]} cy={centre[1]} rx="247" ry="173" fill="url(#he-aqua)" opacity=".65"/>
    {anchors.map(({id,cx,cy},i)=><g key={id}>
     <ellipse cx={cx} cy={cy+6} rx="159" ry="98" opacity={highlight===i?.9:.52} fill={highlight===i?'url(#he-amber)':'url(#he-aqua)'}/>
     <ellipse cx={cx} cy={cy+9} rx="122" ry="55" fill="url(#he-shadow)"/>
    </g>)}
    {anchors.map(({path},i)=><Route key={i} d={path} lit={highlight<0||highlight===i}/>)}
    <Route d={fuel} fuel lit={highlight<0||highlight===0||highlight===3}/>
   </svg>
   <canvas ref={canvas} tabIndex={0} role="img" aria-label="HYSON ecosystem. Use plus and minus to zoom, arrows to rotate and Home to reset. Drag to move when zoomed in." style={{opacity:live?1:0}}/>
   <div className="he-pins" role="group" aria-label="Select a pillar to follow its connections"
    style={{width:100000/crop.width+'%',height:80000/crop.height+'%',left:-100*crop.left/crop.width+'%',top:-100*crop.top/crop.height+'%'}}>
    {!live&&<img className="he-backup" loading="lazy" width="1024" height="819" src="/models/ecosystem.webp" alt=""/>}
    {anchors.map(({id,cx,above,label,hitHeight},i)=>{
     return <button key={id} className={'he-node'+(above?' he-above':'')} aria-pressed={step===i} data-receiving={highlight>=0&&(highlight+1)%5===i}
      aria-label={'Trace '+steps[i].pillar.name} aria-controls="he-story"
      style={{left:cx/10+'%',top:label/8+'%',height:hitHeight/8+'%'}}
      onPointerEnter={e=>{if(e.pointerType==='mouse'&&!pointers.current.size)hover(i)}} onPointerLeave={()=>hover(-1)}
      onFocus={e=>{if(zoomed&&e.currentTarget.matches(':focus-visible')){stop();render(focusOn(i,position.current))}}}
      onClick={e=>{if(!moved.current||e.detail===0)pick(i)}}>
      <span>{steps[i].title}</span>
     </button>
    })}
   </div>
  </div>
  <div className="he-panel">
   <ViewerControls name="Ecosystem controls" scale={view.zoom} zoom={zoom} fit={()=>glide({...position.current,x:0,y:0,zoom:1})}
    turn={live?sign=>turn(sign*arc):undefined} reset={reset} motion={motion} toggleMotion={()=>animate(!motion)} kind="flows"/>
   <div className="he-hint">{zoomed?'Drag to pan. Select the percentage to fit the view.':live?'Drag to rotate or select a pillar to explore.':'Select a pillar to explore.'}</div>
  </div>
 </div>
}
const duration=10500
export default function Ecosystem(){
 const [step,select]=useState(-1),[play,run]=useState(false)
 const [visible,watch]=useState(false),[inTab,active]=useState(true)
 const section=useRef<HTMLElement>(null),story=useRef<HTMLDivElement>(null)
 const {viewer,toggle,full,expand}=useImmersive()
 const current=steps[step],next=steps[(step+1)%5]
 const playing=play&&(visible||full)&&inTab
 useEffect(()=>{
  const here=()=>active(!document.hidden)
  const observer=new IntersectionObserver(([e])=>watch(e.isIntersecting),{threshold:0})
  observer.observe(section.current!)
  document.addEventListener('visibilitychange',here);here()
  return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',here)}
 },[])
 useEffect(()=>{
  if(!playing)return
  const timer=setTimeout(()=>{if(step===4)run(false);else select(step+1)},duration)
  return ()=>clearTimeout(timer)
 },[step,playing])
 function pick(i:number,automatic=false){
   run(automatic);select(i)
   if(i>=0&&!full&&window.innerWidth<=880)requestAnimationFrame(()=>{
    const el=story.current
    if(el&&el.getBoundingClientRect().bottom>innerHeight-76)el.scrollIntoView({block:'nearest'})
   })
 }
 return <section ref={section} className="he-band" id="ecosystem" aria-labelledby="he-title">
  <div ref={viewer} className="he-wrap" data-full={full} data-detail={!!current} role={full?'dialog':undefined} aria-modal={full||undefined} aria-labelledby={full?'he-title':undefined}>
   <ExpandButton toggle={toggle} expand={expand} full={full}/>
   <div className="he-head">
    <div className="tag"><Box size={17} aria-hidden/>Interactive 3D</div>
    <h2 id="he-title">The HYSON ecosystem<span>.</span></h2>
   </div>
   <Orbit step={step} pick={pick} visible={(visible||full)&&inTab} full={full}/>
   <div className="he-copy" id="he-story" ref={story}>
    {current?<div className="he-sequence">
     <div className="he-indicator">
      <span>Step {step+1} of 5</span>
      <div aria-hidden="true" className="he-progress">{steps.map((s,i)=><i key={s.title} data-done={i<=step}/>)}</div>
      <button onClick={()=>pick(-1)}>Overview</button>
     </div>
     <div aria-live="polite" aria-atomic="true">
      <h3>{current.title} <MoveRight size={29} strokeWidth={1.4} aria-hidden/><span className="he-only">to </span>{next.title}</h3>
      <p>{current.detail}</p>
      <a href={'/future/'+current.pillar.id}>Explore {current.pillar.name}</a>
     </div>
    </div>:<p className="he-intro">How could a cold room stay powered through a cloudy week? Follow one LPG delivery through all five proposed pillars.</p>}
    <div className="he-actions">
     <button className="pill warm" onClick={()=>play?run(false):pick(step===-1||step===4?0:step,true)}>
      {play?<Pause size={17} fill="currentColor" aria-hidden/>:<Play size={17} fill="currentColor" aria-hidden/>}
      {play?'Pause story':step===4?'Replay story':step<0?'Play the story':'Play from here'}
     </button>
     {current&&<div className="he-browse">
       <button aria-label="Previous connection" title="Previous connection" onClick={()=>pick((step+4)%5)}><ChevronLeft aria-hidden size={20}/></button>
       <button aria-label="Next connection" title="Next connection" onClick={()=>pick((step+1)%5)}><ChevronRight aria-hidden size={20}/></button>
     </div>}
    </div>
    <div className="he-key"><span>LPG delivery</span><span>Records &amp; decisions</span></div>
   </div>
  </div>
 </section>
}
