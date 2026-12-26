import assert from 'node:assert/strict'
import {home,frame,limit,magnify,maxZoom,minZoom} from '../app/engine/framing.js'
import {createNetwork} from '../app/engine/ecosystem.js'
import {layout,normalView,stations} from '../app/engine/constellation.js'

// Verify registration of the six 3D objects and the route hit areas on the
// software renderer, including when a visitor turns the camera around.
globalThis.window={devicePixelRatio:2}
let pixels
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:p=>pixels=p.data}
const canvas={clientWidth:1000,addEventListener(){},removeEventListener(){},getContext:k=>k==='2d'?ctx:null}
const renderer=createNetwork(canvas,assert.fail)
const views=[normalView,{yaw:.55,tilt:.8},{yaw:1.67,tilt:.61},{yaw:Math.PI,tilt:.73},{yaw:4.45,tilt:.76}]
let first
for(const view of views){
 renderer.draw(view)
 const img=Buffer.from(pixels)
 if(!first)first=img
 else assert.notDeepEqual(img,first)
 const {anchors,centre,fuel}=layout(view)
 assert.equal(anchors.length,5)
 assert.ok(fuel.startsWith('M'+anchors[0].cx.toFixed(2)+','+anchors[0].cy.toFixed(2)))
 assert.ok(fuel.endsWith(anchors[3].cx.toFixed(2)+','+anchors[3].cy.toFixed(2)))
 for(const [x,y] of [...anchors.map(a=>[a.cx,a.cy]),centre]){
   let count=0
   for(let u=-48;u<48;u++)for(let v=-68;v<25;v++){
    const idx=Math.round((x+u)*canvas.width/1000)+canvas.width*Math.round((y+v)*canvas.height/800)
    if(img[idx*4+3])count++
   }
   assert.ok(count>950,'Projected object at '+x+','+y)
 }
}
for(const tilt of [.60,.69,.80])for(let i=0;i<360;i++){
 const {anchors}=layout({yaw:i*Math.PI/180,tilt})
 for(const [j,a] of anchors.entries()){
   assert.equal(stations[j].id,a.id)
   assert.ok(a.cx>155&&a.cx<845&&a.label<785&&a.label>=52&&a.hitHeight>130)
   for(const b of anchors.slice(j+1))assert.ok(Math.abs(a.cx-b.cx)>262||Math.abs(a.label-b.label)>115)
 }
}
renderer.draw(normalView)
assert.ok(first.equals(Buffer.from(pixels)))
if(process.argv.includes('--write')){
 const sharp=(await import('sharp')).default
 await sharp(first,{raw:{width:canvas.width,height:canvas.height,channels:4}}).webp({quality:95,effort:5}).toFile('public/models/ecosystem.webp')
}
// Responsive camera, touch gestures and the zoomed-in software path.
for(const [w,h] of [[320,330],[390,540],[844,326],[1100,700],[1680,950]]){
 const size={w,h},initial=frame(size,home)
 canvas.clientWidth=w;canvas.clientHeight=h
 renderer.draw(home,initial)
 const reset=Buffer.from(pixels)
 for(const tilt of [.6,.69,.8]){
   const bounds=frame(size,{...home,tilt})
   for(let i=0;i<360;i+=3){
     for(const a of layout({yaw:i*Math.PI/180,tilt}).anchors){
       const y=(a.label-bounds.top)*bounds.scale
       assert.ok(Math.min(y,h-y)>=(h<500||w<580?32:41))
     }
   }
 }
 const dx=initial.scale*200,dy=-initial.scale*110
 const pinch=magnify(home,2,initial.scale,dx,dy,8,-4)
 const crop=frame(size,pinch)
 assert.ok(Math.abs((700-crop.left)*crop.scale-(w/2+dx+8))<1e-7)
 assert.ok(Math.abs((290-crop.top)*crop.scale-(h/2+dy-4))<1e-7)
 assert.equal(magnify(pinch,.2,crop.scale,dx,dy).zoom,minZoom)
 const extreme=limit({...home,x:-9999,y:-9999,zoom:15})
 assert.equal(extreme.zoom,maxZoom)
 for(const v of [pinch,extreme]){
   renderer.draw(v,frame(size,v))
   assert.ok(pixels.some(p=>p>0),'the scene must not pan completely out of sight')
   assert.ok(!reset.equals(Buffer.from(pixels)))
 }
 renderer.draw(home,initial)
 assert.ok(reset.equals(Buffer.from(pixels)))
}
console.log('Responsive views, maximum pan and pinch anchoring passed.')
renderer.dispose()
console.log('Ecosystem: all six objects aligned in five camera views. Labels checked at 1,080 angles. Reset reproduced original frame.')
