// All rendering paths use the same window on the 1000 × 800 projection.
// x and y are the offset of its centre, in the original projection units.
export const minZoom = .75, maxZoom = 3
export const home = {yaw:0,tilt:.69,zoom:1,x:0,y:0}
export const clamp = (n,low,high)=>Math.max(low,Math.min(n,high))
export function limit(view){
 const zoom = clamp(view.zoom,minZoom,maxZoom)
 const extra = Math.max(0,(zoom-1)/zoom)
 // An elliptical boundary keeps at least part of the orbit in frame.
 const x=clamp(view.x,-560*extra,560*extra),y=clamp(view.y,-475*extra,475*extra)
 const unit=Math.max(1,Math.hypot(x/(560*extra||1),y/(475*extra||1)))
 return {...view,zoom,tilt:clamp(view.tilt,.6,.8),x:x/unit,y:y/unit}
}
export function frame({w,h},view){
 const label=h<500||w<580?32:41
 const extent=340+300*(view.tilt-.69)
 const scale=Math.min(w/942, Math.max(1,h-2*label)/(2*extent))*view.zoom
 const width=w/scale,height=h/scale
 return {left:500+view.x-width/2,top:400+view.y-height/2,width,height,scale}
}
// Hold the point under the cursor or between two fingers as the lens changes.
export function magnify(view,zoom,scale,dx,dy,shiftX=0,shiftY=0){
 const z=clamp(zoom,minZoom,maxZoom)
 const ratio=view.zoom/z
 return limit({...view,zoom:z,x:view.x+(dx*(1-ratio)-shiftX*ratio)/scale,
  y:view.y+(dy*(1-ratio)-shiftY*ratio)/scale})
}
