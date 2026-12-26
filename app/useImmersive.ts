import {useEffect,useRef,useState} from 'react'

// Keep the live canvas mounted, including on phones and embedded viewers
// that do not permit element fullscreen.
export function useImmersive(){
 const viewer=useRef<HTMLDivElement>(null)
 const toggle=useRef<HTMLButtonElement>(null)
 const [full,setFull]=useState(false)
 const pageTop=useRef(0)
 function leave(){
   if(document.fullscreenElement===viewer.current)void document.exitFullscreen().catch(()=>{})
   setFull(false)
 }
 function expand(){
   const root=viewer.current
   if(!root)return
   if(full){leave();return}
   pageTop.current=window.scrollY
   root.parentElement!.style.height=root.parentElement!.offsetHeight+'px'
   setFull(true)
   if(document.fullscreenEnabled&&root.requestFullscreen){
     try{void root.requestFullscreen().catch(()=>{/* The fixed viewport remains usable. */})}catch{}
   }
 }
 useEffect(()=>{
   if(!full)return
   const root=viewer.current!, holder=root.parentElement!, trigger=toggle.current
   const previousOverflow=document.documentElement.style.overflow
   const inert:HTMLElement[]=[]
   for(let node:HTMLElement=root;node.parentElement;node=node.parentElement){
     for(const el of node.parentElement.children){
       if(el!==node&&el instanceof HTMLElement&&!el.inert){
         inert.push(el);el.inert=true
       }
     }
     if(node.parentElement===document.body)break
   }
   document.documentElement.style.overflow='hidden'
   trigger?.focus({preventScroll:true})
   const changed=()=>{if(document.fullscreenElement!==root)setFull(false)}
   const key=(e:KeyboardEvent)=>{
     if(e.key==='Escape'){e.preventDefault();leave();return}
     if(e.key!=='Tab')return
     const items=Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],[tabindex="0"]')).filter(el=>el.getClientRects().length)
     const start=items[0],last=items[items.length-1]
     if(document.activeElement===(e.shiftKey?start:last)){
       e.preventDefault();(e.shiftKey?last:start)?.focus({preventScroll:true})
     }
   }
   document.addEventListener('fullscreenchange',changed)
   document.addEventListener('keydown',key)
   return ()=>{
     document.removeEventListener('fullscreenchange',changed)
     document.removeEventListener('keydown',key)
     inert.forEach(n=>{n.inert=false})
     document.documentElement.style.overflow=previousOverflow
     holder.style.removeProperty('height')
     trigger?.focus({preventScroll:true})
     // Browser fullscreen restoration may scroll the previously focused
     // control to the centre. Keep the same place in the article instead.
     if(root.isConnected){
       const restore=()=>{if(root.isConnected&&root.dataset.full==='false')
         window.scrollTo({top:pageTop.current,behavior:'instant'})}
       restore();requestAnimationFrame(restore)
     }
   }
 },[full])
 return {viewer,toggle,full,expand}
}
