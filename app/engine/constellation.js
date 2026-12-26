// Plane coordinates shared by the camera, the SVG routes, and the accessible
// controls. The five links on the rim represent records and decisions. The
// separate inner link carries physical LPG directly from Trading to Power.
export const arc=Math.PI*2/5, radius=6.40, distance=56, target=.20, span=19.25
export const normalView={yaw:0,tilt:.69}
export const stations=[
 {id:'trading',size:.325,turn:-.44,base:.66,depth:1.16},
 {id:'verify',size:.383,turn:-.33,base:.535,depth:1.28},
 {id:'iq',size:.351,turn:-.08,base:.46,depth:1.13},
 {id:'power',size:.368,turn:.36,base:.535,depth:1.50},
 {id:'chain',size:.34,turn:.39,base:.46,depth:1.08}
]
export function polar(angle,r=radius){return [r*Math.sin(angle),0,-r*Math.cos(angle)]}
export function centre(i){return polar((i-2)*arc)}
export function projection({yaw,tilt}){
 const a=Math.sin(yaw),b=Math.cos(yaw),s=Math.sin(tilt),c=Math.cos(tilt)
 return ([x,y,z])=>{
  const d=x*a+z*b, h=y-target, k=1000/span*distance/(distance-d*c-h*s)
  return [500+(x*b-z*a)*k,400+(d*s-h*c)*k]
 }
}
export function layout(view){
 const project=projection(view)
 const path=points=>'M'+points.map(v=>project(v).map(n=>n.toFixed(2)).join(',')).join('L')
 const segment=(start,end,r=radius,n=24)=>path(Array.from({length:n+1},(_,k)=>polar(start+(end-start)*k/n,r)))
 const anchors=stations.map(({turn,depth,id},i)=>{
   const [x,,z]=centre(i)
   const [cx,cy]=project([x,0,z])
   const u=turn-view.yaw,ext=Math.abs(Math.sin(u))*2.06+Math.abs(Math.cos(u))*depth
   const bottom=project([x+Math.sin(view.yaw)*ext,0,z+Math.cos(view.yaw)*ext])[1]
   const a=(i-2)*arc
   // Place the back labels above the silhouettes so neither segment of
   // the physical fuel line appears to terminate on a label.
   const above=cy<424
   const label=above?Math.max(52,cy-[118,148,126,135,140][i]):bottom
   const hitHeight=above?cy-label+44:label-project([x,1.1,z])[1]+55
   return {id,cx,cy,above,label,hitHeight,path:segment(a,a+arc),spoke:path([polar(a,1.6),polar(a)])}
 })
 const source=centre(0),destination=centre(3)
 // A shallow bend carries the line past the central landmark.
 const fuel=path(Array.from({length:41},(_,j)=>{
   const t=j/40
   return source.map((v,k)=>(1-t)*(1-t)*v+2*(1-t)*t*[2.25,0,2.75][k]+t*t*destination[k])
 }))
 return {anchors,fuel,centre:project([0,0,0]),rings:[1.85,2.05,3.15,5.98,6.80,8.5,8.69,9.54].map(r=>segment(0,Math.PI*2,r,80)+'Z')}
}
