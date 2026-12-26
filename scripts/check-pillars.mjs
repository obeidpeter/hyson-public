// Exercise real 3D projection, depth and the no-WebGL path with in-memory pixels.
// Run with --write to rebuild the 20 light-weight stills from the same geometry.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {geometry} from '../app/engine/chapters.js'
import {mount} from '../app/engine/carrier.js'
import {adjustLens,constrainLens,fitted} from '../app/engine/modelLens.js'
import {minZoom,maxZoom} from '../app/engine/framing.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} should equal ${b}`)
for(const [w,h] of [[390,844],[900,620],[1920,750]]){
 const edge=constrainLens({zoom:10,x:100,y:-100},w,h)
 assert.equal(edge.zoom,maxZoom)
 assert.ok(edge.x>0&&edge.x<.5&&edge.y<0&&edge.y>-.5)
 assert.deepEqual(adjustLens(edge,w,h,1),fitted)
 assert.deepEqual(adjustLens(edge,w,h,0),{...fitted,zoom:minZoom})
 // A moving pinch midpoint stays over the same point, including a later pan.
 const pinch=adjustLens(fitted,w,h,2,24,-20,8,4)
 const pan=adjustLens(pinch,w,h,2,0,0,-12,9)
 near((24-pan.x*w)*pan.zoom,24+8-12)
 near((-20-pan.y*h)*pan.zoom,-20+4+9)
}

const write=process.argv.includes('--write')
globalThis.ResizeObserver=globalThis.IntersectionObserver=class {observe(){} disconnect(){}}
globalThis.cancelAnimationFrame=()=>{}
globalThis.window={devicePixelRatio:1.5}
for(const id of ['trading','power','verify','chain','iq']){
 const scene=geometry(id)
 assert.equal(scene.views.length,4)
 assert.equal(scene.pins.length,3)
 const tris=scene.model.children.reduce((n,x)=>n+x.geometry.attributes.position.count/3,0)
 for(const m of scene.model.children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 let pixels,markers
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:p=>pixels=p.data}
 const canvas={clientWidth:900,clientHeight:620,addEventListener(){},removeEventListener(){},getContext:key=>key==='2d'?ctx:null}
 const obj=mount(canvas,assert.fail,0,p=>markers=p,scene)
 const frames=new Set()
 for(let n=0;n<=3;n++){
  obj.preset(n)
  const {width,height}=canvas
  const image=Buffer.from(pixels)
  const sample=image.filter((v,i)=>i%4===3&&v>0).length
  assert.ok(sample>width*height*.038,id+' view '+n+' visible')
  const stamp=image.filter((v,i)=>i%443===0).toString('base64')
  assert(!frames.has(stamp),id+' distinct view '+n)
  frames.add(stamp)
  if(!n){assert.ok(markers.every(([x,y,v])=>v&&x>0&&y>0&&x<100&&y<100));console.log(id,tris,'triangles',markers.map(([x,y])=>[Math.round(x),Math.round(y)]))}
  if(write){
   const sharp=(await import('sharp')).default
   fs.mkdirSync('public/models',{recursive:true})
   await sharp(image,{raw:{width,height,channels:4}}).webp({quality:88,effort:5}).toFile('public/models/'+id+'-'+n+'.webp')
  }
  // Match the marker projection to the pan and zoom, even for close-ups.
  const original=markers
  const lens=adjustLens(fitted,canvas.clientWidth,canvas.clientHeight,maxZoom,48,-32)
  obj.lens(lens)
  assert.ok(!image.equals(Buffer.from(pixels)),id+' view '+n+' magnified')
  original.forEach(([x,y],i)=>{
   near(markers[i][0],50+(x-50-lens.x*100)*lens.zoom)
   near(markers[i][1],50+(y-50-lens.y*100)*lens.zoom)
  })
  obj.lens(fitted)
  assert.ok(image.equals(Buffer.from(pixels)),id+' view '+n+' restored after zoom')
  obj.rotate(.28,.07,1.05)
  assert.notDeepEqual(Buffer.from(pixels),image)
  obj.preset(n)
  assert.ok(image.equals(Buffer.from(pixels)))
 }
 // Test the animated camera path independently of GPU availability.
 let tick
 globalThis.requestAnimationFrame=callback=>{tick=callback;return 1}
 globalThis.cancelAnimationFrame=()=>{tick=undefined}
 const last=Buffer.from(pixels)
 obj.preset(0,true)
 tick(performance.now()+225)
 assert.notDeepEqual(Buffer.from(pixels),last)
 const middle=Buffer.from(pixels)
 tick(performance.now()+700)
 assert.notDeepEqual(Buffer.from(pixels),middle)
 const arrived=Buffer.from(pixels)
 obj.preset(0)
 assert.ok(arrived.equals(Buffer.from(pixels)))
 obj.preset(1,true)
 obj.rotate(.2,.1,1)
 assert.equal(tick,undefined)
 window.matchMedia=()=>({matches:true})
 obj.preset(2,true)
 assert.equal(tick,undefined)
 delete window.matchMedia
 obj.dispose()
}
console.log('5 models, 20 views. Geometry, pin placement, rotation, zoom and resets passed.')
