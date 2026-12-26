// Original HYSON monogram, extruded from the site's 51-unit symbol.
export function hub({drum,quad,tilt}){
 const midnight=0x031725,petrol=0x07354a,blue=0x0c4b5c,silver=0x93bdc7,
       aqua=0x42e9db,orange=0xff6928
 // Turned metal rim and recessed light band
 for(const [c,r,lo,hi] of [
  [midnight,1.57,0,.093],[silver,1.541,.093,.124],
  [petrol,1.49,.124,.181],[aqua,1.467,.181,.23],
  [blue,1.49,.23,.29],[silver,1.475,.29,.318],
  [petrol,1.436,.318,.352],[midnight,1.32,.352,.378]
 ])drum(c,0,(lo+hi)*.5,0,r,hi-lo,false,64)

 // Five luminous interruptions around the top ring.
 const rim=(a,r)=>[r*Math.sin(a),.355,r*Math.cos(a)]
 for(let i=0;i<5;i++){
  const a=i*2*Math.PI/5
  tilt(orange,1.37*Math.sin(a),.36,1.37*Math.cos(a),.147,.021,.091,0,a)
  for(let j=0;j<12;j++){
   const t=a+.11+j*(2*Math.PI/5-.22)/12, u=t+(2*Math.PI/5-.22)/12
   quad(aqua,rim(t,1.403),rim(u,1.403),rim(u,1.362),rim(t,1.362))
  }
 }

 // A slight backwards cant keeps the full H legible from above.
 const s=Math.sin(.38),c=Math.cos(.38)
 function p([x,y],z){
  const h=(46-y)*.044
  return [(x-25)*.044,.38+h*c+z*s,.3-h*s+z*c]
 }
 for(const x of [0,26]){
  const loop=(m,d)=>[[x+m*1.24,46-m],[x+14-m*.78,46-m],[x+24-m*1.24,2+m],[x+10+m*.78,2+m]].map(v=>p(v,d))
  const back=loop(0,-.143),front=loop(0,.119),cap=loop(.6,.146)
  quad(0xeefbff,...cap)
  quad(0xf1faff,...back.slice().reverse())
  for(let k=0;k<4;k++){
   const j=(k+1)%4
   quad(k===2?0xcce7ed:0x719daf,back[k],back[j],front[j],front[k])
   quad(0xdeeff6,front[k],front[j],cap[j],cap[k])
  }
 }
 // Match both cubic curves of the orange crossbar at common x positions.
 function bezier(a,b,c,d,t){
  const u=1-t
  return u*u*u*a+3*u*t*(u*b+t*c)+t*t*t*d
 }
 function at(x,lower){
  const xs=lower?[20,39]:[12,30],ys=lower?[38,26,25]:[31,18,21]
  let l=0,h=1
  for(let i=0;i<16;i++){
   const t=(l+h)*.5
   if(bezier(1,...xs,51,t)<x)l=t
   else h=t
  }
  return [x,bezier(...ys,10,(l+h)*.5)]
 }
 let prev
 for(let j=0;j<=20;j++){
  const x=1+49.84*j/20
  const high=at(x,false),low=at(x,true)
  const slice=[p(low,.213),p(high,.213),p(high,-.176),p(low,-.176)]
  if(!prev)quad(0xe95921,...slice)
  else for(let k=0;k<4;k++){
   const b=(k+1)%4
   quad([orange,0xff7b36,orange,0xad3813][k],prev[k],slice[k],slice[b],prev[b])
  }
  prev=slice
 }
 quad(0xe95921,...prev.reverse())
}
