import {ship,mount} from './carrier.js'
import {industry} from './stages.js'
import {gridModels} from './gridModels.js'
import {digitalModels} from './digitalModels.js'

function depot(tools){
 const {box,drum,tilt}=tools
 const navy=0x102f3c,teal=0x087b78,amber=0xff813a,white=0xfbf8ee,steel=0xa7c1c3,glass=0x155367
 // A new weighbridge diorama using the same semi-trailer as the LPG journey.
 industry(3,{...tools,
  box(c,x,y,z,...rest){box((c===0xff803a||c===0xe45a21)&&x>3&&y>.8?teal:c,x,y,z,...rest)},
  pipe(c,a,b,r,n){if(r>.019)tools.pipe(c,a,b,r,Math.min(n||8, r<.1?6:24))}
 })
 box(navy,0,-.42,-.2,13.6,.48,6.7)
 box(teal,0,-.59,-.2,13.66,.068,6.76)
 box(0xb4c7c5,0,-.14,-.2,13.52,.12,6.62)
 box(0x617881,0,-.061,0,13.43,.09,3.64)
 box(0x2d424c,0,-.028,0,12.16,.046,2.95)
 box(0x1a303c,.1,-.008,.015,11.34,.01,2.15)
 for(const sign of [-1,1]){
  box(amber,0,.002,sign*1.54,13.4,.025,.078)
  for(let i=0;i<12;i++){
   box(i%2?white:0x3c565f,-5.5+i,.038,sign*1.75,.98,.14,.18)
  }
  for(let x of [-6.14,6.14]){
   drum(navy,x,.09,sign*1.84,.119,.29)
   drum(white,x,.29,sign*1.84,.075,.29)
   drum(amber,x,.455,sign*1.84,.075,.1)
  }
 }
 // Short inspection hut with glazed panes and a shallow equipment canopy.
 const x=-4.85
 box(navy,x,.066,-2.64,2.88,.28,1.58)
 box(white,x,1.45,-2.64,2.65,2.51,1.5)
 box(0x265262,x,1.96,-2.64,2.69,1.12,1.535)
 for(let z of [-1.87,-3.41])for(let j of [-1.31,-.437,.437,1.31])box(white,x+j,1.95,z,.055,1.13,.052)
 for(let s of [-1,1])box(white,x+s*1.341,1.95,-2.64,.054,1.13,.046)
 box(teal,x,2.73,-2.61,3.02,.19,1.86)
 box(white,x,2.865,-2.61,3.04,.1,1.84)
 for(let j=0;j<12;j++)box(steel,x-1.32+j*.24,2.93,-2.65,.024,.035,1.71)
 box(amber,x,.88,-2.62,2.7,.18,1.58)
 // Weight indicator, approach bollards and barriers.
 box(navy,-4.8,.47,2.33,.154,1.1,.154)
 box(navy,-4.8,1.24,2.33,1.38,.62,.24)
 box(glass,-4.8,1.24,2.462,1.21,.45,.04)
 for(let i=0;i<4;i++)for(let j of [0,1])box(0x87ffd4,-5.18+i*.24,1.13+j*.22,2.5,.142,.042,.023)
 for(let i=0;i<6;i++){
   const q=.86+i*.81
   box(navy,q,.012,-2.71,.33,.2,.33)
   drum(amber,q,.346,-2.71,.09,.71)
   drum(white,q,.622,-2.71,.095,.12)
 }
 for(let i=0;i<3;i++){
   box(steel,-2.2+1.95*i,.018,2.55,.92,.183,.152)
   for(const s of [-1,1])box(navy,-2.2+1.95*i+.4*s,.206,2.55,.058,.57,.06)
   box(amber,-2.2+1.95*i,.48,2.55,.87,.059,.067)
 }
 // Arrow markings on approach.
 for (const q of [4.28,5.08,5.88])for(const s of [-1,1])tilt(white,q,.00,2.445+s*.23,.63,.022,.123,0,.77*s,0)
 return {views:[[.55,.39,1,0,1.2,0],[.76,.23,2.5,4,1.5,0],[-.23,.32,1.62,-1.55,1.76,0],[.29,.35,2.68,-4.56,1.15,1.64]],pins:[[4.75,2.43,.89],[-1.62,2.48,.78],[-4.8,1.36,2.55]]}
}

export function geometry(id){
 let setup
 const model=ship(0,tools=>{
  if(id==='trading')setup=depot(tools)
  else if(id==='power'||id==='verify')setup=gridModels(id,tools)
  else setup=digitalModels(id,tools)
 })
 return {...setup,model}
}
export function chapter(canvas,id,fail,project){
 const scene=geometry(id)
 return mount(canvas,fail,0,project,scene)
}
