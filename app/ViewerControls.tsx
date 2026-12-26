import {Maximize,Minimize,Plus,Minus,RotateCcw,RotateCw,Focus,Play,Pause} from 'lucide-react'
import type {Ref} from 'react'
import {minZoom,maxZoom} from './engine/framing.js'
import './viewer.css'

export function ExpandButton({full,toggle,expand}:{full:boolean,toggle:Ref<HTMLButtonElement>,expand:()=>void}){
 return <button className="he-expand" ref={toggle} onClick={expand} aria-label={full?'Exit full screen':'Full screen'} title={full?'Exit full screen (Esc)':'Full screen'}>
  {full?<Minimize size={19} aria-hidden/>:<Maximize size={19} aria-hidden/>}
  <span>{full?'Exit full screen':'Full screen'}</span>
 </button>
}

type Tools={
 name:string,scale:number,zoom:(delta:number)=>void,fit:()=>void,
 turn?: (sign:number)=>void,reset:()=>void,
 motion:boolean,toggleMotion?:()=>void,kind:'flows'|'rotation'
}
export function ViewerControls({name,scale,zoom,fit,turn,reset,motion,toggleMotion,kind}:Tools){
 const label=kind==='flows'?(motion?'Pause flows':'Animate flows'):(motion?'Pause rotation':'Start rotation')
 return <div role="group" aria-label={name} className="he-controls">
  <button title="Zoom out (−)" aria-label="Zoom out" disabled={scale<=minZoom} onClick={()=>zoom(-.25)}><Minus aria-hidden size={20}/></button>
  <button className="he-percent" title="Reset zoom" aria-label="Reset zoom" onClick={fit}>
   <span aria-live="polite" aria-atomic="true">{Math.round(scale*100)}%</span>
  </button>
  <button title="Zoom in (+)" aria-label="Zoom in" disabled={scale>=maxZoom} onClick={()=>zoom(.25)}><Plus aria-hidden size={20}/></button>
  <i/>
  {turn&&<>
   <button title="Rotate left" aria-label="Rotate left" onClick={()=>turn(-1)}><RotateCcw aria-hidden size={19}/></button>
   <button title="Rotate right" aria-label="Rotate right" onClick={()=>turn(1)}><RotateCw aria-hidden size={19}/></button>
  </>}
  <button title="Reset 3D view (Home)" aria-label="Reset 3D view" onClick={reset}><Focus aria-hidden size={20}/></button>
  {toggleMotion&&<>
   <i/>
   <button title={label} aria-label={label} onClick={toggleMotion}>{motion?<Pause aria-hidden size={17}/>:<Play aria-hidden size={17}/>}</button>
  </>}
 </div>
}
