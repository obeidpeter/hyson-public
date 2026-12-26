import * as T from './three.js'
import {ship,software} from './carrier.js'
import {geometry} from './chapters.js'
import {hub} from './hub.js'
import {stations,centre,span,distance,target} from './constellation.js'

// All five miniatures share one physical coordinate system, scene and depth
// buffer. Bake their placement once so the software path sees the same meshes.
export function assemble(){
 const root=ship(0,hub)
 stations.forEach(({id,turn,size,base},i)=>{
   const {model}=geometry(id),[x,,z]=centre(i)
   for(const piece of [...model.children]){
     piece.geometry.scale(size,size,size).rotateY(turn).translate(x,base*size,z)
     root.add(piece)
   }
 })
 return root
}
export function createNetwork(canvas,onError){
 const model=assemble(),scene=new T.Scene()
 const camera=new T.PerspectiveCamera(360/Math.PI*Math.atan(.4*span/distance),1.25,.3,130)
 let gl
 try{gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})}catch{}
 const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):software(canvas,model,1850,1320)
 const sun=(c,n,x,y,z)=>{const l=new T.DirectionalLight(c,n);l.position.set(x,y,z);scene.add(l)}
 scene.add(model,new T.HemisphereLight(0xe2f8ff,0x8bbac5,1.45))
 sun(0xffecc9,2.6,3,6,4);sun(0x8cf4fa,2.74,-2,4,-6);sun(0xc8dcff,.72,-8,0,1)
 function lost(e){e.preventDefault();onError()}
 canvas.addEventListener('webglcontextlost',lost)
 let width=0,height=0,pixelRatio=0
 return {
   draw({yaw,tilt},windowOnPlane){
     const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight||w*.8)
     const ratio=Math.min(2.45,Math.max(1.5,window.devicePixelRatio||1),3500/w,2800/h,Math.sqrt(5400000/(w*h)))
     if(w!==width||h!==height||ratio!==pixelRatio){
       renderer.setPixelRatio(ratio)
       renderer.setSize(w,h,false)
       width=w;height=h;pixelRatio=ratio
     }
     const crop=windowOnPlane||{left:0,top:0,width:1000,height:800}
     camera.setViewOffset(1000,800,crop.left,crop.top,crop.width,crop.height)
     camera.position.set(distance*Math.sin(yaw)*Math.cos(tilt),target+distance*Math.sin(tilt),distance*Math.cos(yaw)*Math.cos(tilt))
     camera.lookAt(0,target,0)
     renderer.render(scene,camera)
   },
   dispose(){
     canvas.removeEventListener('webglcontextlost',lost)
     for(const piece of model.children){piece.geometry.dispose();piece.material.dispose()}
     renderer.dispose()
   }
 }
}
