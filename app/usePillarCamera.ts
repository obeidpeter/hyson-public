import {useEffect,useRef,useState} from 'react'
import {adjustLens,constrainLens,fitted} from './engine/modelLens.js'
import {clamp,minZoom,maxZoom} from './engine/framing.js'
import type {PillarId} from './pillars'

type Lens=typeof fitted
type Camera={
 preset:(i:number)=>void,rotate:(dx:number,dy:number)=>void,
 lens:(v:Lens)=>void,spin:(value:boolean)=>void,dispose:()=>void
}

export function usePillarCamera(id:PillarId,full:boolean){
 const host=useRef<HTMLCanvasElement>(null),orbit=useRef<HTMLDivElement>(null)
 const camera=useRef<Camera|null>(null),pins=useRef<(HTMLButtonElement|null)[]>([])
 const [state,phase]=useState<'still'|'ready'|'offline'>('still')
 const [spin,turn]=useState(false),[show,mark]=useState(true)
 const [step,setStep]=useState(0),current=useRef(0)
 const [lens,setLens]=useState(fitted),position=useRef(fitted)
 const animation=useRef(0),queued=useRef(0),destination=useRef<number|null>(null)
 const live=state==='ready'
 const fingers=useRef(new Map<number,{x:number,y:number}>())
 const anchor=useRef({x:0,y:0,distance:0,lens:fitted})
 const moved=useRef(false)

 function stop(){
   cancelAnimationFrame(animation.current);cancelAnimationFrame(queued.current)
   queued.current=0;destination.current=null
 }
 function paint(next:Lens){
   camera.current?.lens(next);setLens(next)
 }
 function render(next:Lens,queue=false){
   position.current=next
   if(!queue){paint(next);return}
   if(!queued.current)queued.current=requestAnimationFrame(()=>{
     queued.current=0;paint(position.current)
   })
 }
 function glide(to:Lens){
   stop()
   const from=position.current,start=performance.now()
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){render(to);return}
   destination.current=to.zoom
   function tick(now:number){
     const t=clamp((now-start)/260,0,1),q=t*t*(3-2*t)
     if(t===1){destination.current=null;render(to);return}
     const lerp=(a:number,b:number)=>a+(b-a)*q
     render({zoom:lerp(from.zoom,to.zoom),x:lerp(from.x,to.x),y:lerp(from.y,to.y)})
     animation.current=requestAnimationFrame(tick)
   }
   animation.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
   const canvas=host.current!
   let gone=false,model:Camera|undefined
   function error(){
     if(gone)return
     phase('offline');turn(false);camera.current=null
     model?.dispose();model=undefined
   }
   function project(points:[number,number,boolean][]){
     const accepted:number[][]=[],w=canvas.clientWidth,h=canvas.clientHeight
     points.forEach(([x,y,inView],i)=>{
       const button=pins.current[i]
       if(!button)return
       const visible=inView&&Math.min(x,100-x)*w/100>23&&Math.min(y,100-y)*h/100>23&&
         accepted.every(([a,b])=>Math.hypot((x-a)*w/100,(y-b)*h/100)>44)
       if(visible)accepted.push([x,y])
       button.style.visibility=visible?'visible':'hidden'
       button.style.left=x+'%';button.style.top=y+'%'
     })
   }
   const observe=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    observe.disconnect()
    import('./engine/chapters.js').then(({chapter})=>{
     if(gone)return
     model=chapter(canvas,id,error,project)
     camera.current=model
     if(current.current)model.preset(current.current)
     if(position.current.zoom!==1)model.lens(position.current)
     phase('ready')
    }).catch(error)
   },{rootMargin:'520px 0px'})
   observe.observe(canvas)
   const resize=new ResizeObserver(()=>{
     if(!canvas.clientWidth||!canvas.clientHeight||position.current.zoom<=1||destination.current!==null)return
     stop();render(constrainLens(position.current,canvas.clientWidth,canvas.clientHeight))
   })
   resize.observe(canvas)
   return ()=>{gone=true;stop();resize.disconnect();observe.disconnect();model?.dispose();camera.current=null}
 },[id])

 function autoplay(value:boolean){camera.current?.spin(value);turn(value)}
 function focus(i:number){
   stop();autoplay(false)
   if(position.current.zoom!==1)render(fitted)
   current.current=i;setStep(i);camera.current?.preset(i)
   if(!i)mark(true)
 }
 function move(x:number,y=0){
   if(!camera.current)return
   autoplay(false);camera.current.rotate(x,y)
 }
 function zoom(delta:number){
   autoplay(false)
   const el=orbit.current!,v=position.current
   const z=Math.round(((destination.current??v.zoom)+delta)*100)/100
   glide(adjustLens(v,el.clientWidth,el.clientHeight,z))
 }
 function fit(){autoplay(false);glide(fitted)}
 function onKeyDown(e:React.KeyboardEvent){
   if(e.ctrlKey||e.metaKey||e.altKey)return
   switch(e.key){
    case 'ArrowLeft':move(-.24);break
    case 'ArrowRight':move(.24);break
    case 'ArrowUp':move(0,.1);break
    case 'ArrowDown':move(0,-.1);break
    case '+':case '=':zoom(.25);break
    case '-':case '_':zoom(-.25);break
    case 'Home':case '0':focus(0);break
    default:return
   }
   e.preventDefault()
 }
 useEffect(()=>{
   const el=orbit.current!
   function wheel(e:WheelEvent){
     if(!full&&!e.ctrlKey&&!el.contains(document.activeElement))return
     if(!e.deltaY)return
     const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1),v=position.current
     const z=clamp(v.zoom*Math.exp(-clamp(amount*(e.ctrlKey ? .009 : .00165),-.25,.25)),minZoom,maxZoom)
     if(!full&&!e.ctrlKey&&v.zoom===z)return
     e.preventDefault();stop();autoplay(false)
     const r=el.getBoundingClientRect()
     render(adjustLens(v,r.width,r.height,z,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2),true)
   }
   el.addEventListener('wheel',wheel,{passive:false})
   return ()=>el.removeEventListener('wheel',wheel)
 },[full])
 function point(){
   const [a,b]=fingers.current.values()
   if(!b)return {...a,distance:0}
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 function down(e:React.PointerEvent){
   if(e.button!==0||fingers.current.size>=2)return
   stop();autoplay(false)
   fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
   anchor.current={...point(),lens:position.current}
   moved.current=fingers.current.size>1
   ;(e.target as Element).setPointerCapture(e.pointerId)
 }
 function drag(e:React.PointerEvent){
   if(!fingers.current.has(e.pointerId))return
   fingers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const start=anchor.current,now=point(),v=start.lens
   const dx=now.x-start.x,dy=now.y-start.y
   if(!moved.current&&Math.hypot(dx,dy)<4)return
   moved.current=true
   const r=e.currentTarget.getBoundingClientRect()
   if(start.distance){
     render(adjustLens(v,r.width,r.height,v.zoom*now.distance/start.distance,
       start.x-r.left-r.width/2,start.y-r.top-r.height/2,dx,dy),true)
   }else if(v.zoom>1&&!e.shiftKey){
     render(adjustLens(v,r.width,r.height,v.zoom,0,0,dx,dy),true)
   }else if(camera.current){
     if(queued.current)cancelAnimationFrame(queued.current)
     queued.current=requestAnimationFrame(()=>{
       queued.current=0
       camera.current?.rotate(-dx*5.2/r.width,dy*2.5/r.height)
       if(anchor.current===start)anchor.current={...now,lens:v}
     })
   }
 }
 function drop(e:React.PointerEvent){
   if(!fingers.current.delete(e.pointerId))return
   if(fingers.current.size)anchor.current={...point(),lens:position.current}
 }
 const gestures={onPointerDown:down,onPointerMove:drag,onPointerCancel:drop,onPointerUp:drop,onLostPointerCapture:drop}
 return {host,orbit,pins,state,step,spin,show,live,lens,moved,focus,fit,zoom,move,autoplay,mark,onKeyDown,gestures}
}
