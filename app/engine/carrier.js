/* Original illustrative pressurised coastal LPG carrier. Coordinates are in model units.
 * The hull's station lines run aft to forward. Only the upper portion of the
 * independent cylindrical tanks extends above the weather deck in this example.
 * The bundled Three.js ESM subset is 0.188.0, MIT. See three-license.txt. */
import * as T from "./three.js";
import { industry, shots, pins } from "./stages.js";
const V = T.Vector3;
export function ship(stage=1,build) {
 const batches=new Map(),g=new T.Group();
 const white=0xf1eee6, dark=0x0a2837, orange=0xe65316, red=0xac341e, grey=0x9aabae,
     mint=0x9eaead, teal=0x117476, ivory=0xe3ebdd, black=0x031826, warm=0xffbc45;
 function add(c,v,n) {
   if(!batches.has(c)) batches.set(c,{v:[],n:[]});
   const o=batches.get(c); o.v.push(...v);o.n.push(...n);
 }
 function mesh(geo,c,x,y,z,rot) {
   if(rot===true)geo.rotateZ(Math.PI/2);
   else if(rot?.isQuaternion)geo.applyQuaternion(rot);
   geo.translate(x,y,z);
   const b=geo.index?geo.toNonIndexed():geo;add(c,b.attributes.position.array,b.attributes.normal.array);
   if(b!==geo)b.dispose();geo.dispose();
 }
 function box(c,x,y,z,L,H,W){mesh(new T.BoxGeometry(L,H,W),c,x,y,z)}
 function drum(c,x,y,z,r,h,axial=false,n=12){mesh(new T.CylinderGeometry(r,r,h,n),c,x,y,z,axial)}
 function ball(c,x,y,z,L,H=L,W=H,n=12){mesh(new T.SphereGeometry(1,n,n/2).scale(L,H,W),c,x,y,z)}
 function pipe(c,a,b,r=.009,n=6){
    const p=new V(...a),q=new V(...b),axis=q.clone().sub(p),mid=p.clone().add(q).multiplyScalar(.5);
    const geo=new T.CylinderGeometry(r,r,axis.length(),n);
    geo.rotateX(Math.PI/2);geo.lookAt(axis);mesh(geo,c,mid.x,mid.y,mid.z)
 }
 function triangle(c,a,b,d){
   const n=new V(...b).sub(new V(...a)).cross(new V(...d).sub(new V(...a))).normalize().toArray();
   add(c,[...a,...b,...d],[...n,...n,...n])
 }
 function quad(c,a,b,d,e){triangle(c,a,b,d);triangle(c,a,d,e)}
 function tilt(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    mesh(new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).rotateX(rx),c,x,y,z)
 }
 if(build)build({box,drum,ball,pipe,quad,tilt});
 else if(stage!==1)industry(stage,{box,drum,ball,pipe,quad});
 else {
 // Hull half breadth and flare by station.
 const stations=[[-5.7,.55,.25],[-5.58,.74,.39],[-5.26,.95,.67],[-4.7,1.02,.93],[-3.6,1.04,1],
   [2.85,1.04,.99],[3.45,1.01,.94],[4.1,.94,.77],[4.65,.8,.55],[5.2,.57,.28],[5.58,.34,.1],[5.93,.045,.016]];
 function xy([x,beam,base],f,s){
    const shear=Math.max(0,(x-3.85)*.091);
    const shift=Math.max(0,x-4.45)*.20+Math.min(0,x+4.8)*.16;
    return [x-(1-f)*shift,-.49+f*(.93+shear),s*(base+(beam-base)*f)]
 }
 for(let i=1;i<stations.length;i++) {
   const p=stations[i-1],q=stations[i];
   for(const s of [-1,1]){
     for(const [f,k,c] of [[0,.19,red],[.19,.89,dark],[.89,.93,orange],[.93,1,dark],[1,1.017,ivory]]){
      quad(c,xy(p,f,s),xy(q,f,s),xy(q,k,s),xy(p,k,s));
     }
     const a=xy(p,1.017,s),b=xy(q,1.017,s);
     pipe(white,[a[0],a[1]+.13,a[2]],[b[0],b[1]+.13,b[2]],.006);
     for(let j=0;j<Math.ceil((q[0]-p[0])/.36);j++) {
       let m=j/Math.ceil((q[0]-p[0])/.36), [x,y,z]=a.map((v,k)=>v+(b[k]-v)*m);
       pipe(white,[x,y,z],[x,y+.13,z],.006);
     }
   }
   quad(teal,xy(p,1.01,1),xy(q,1.01,1),xy(q,1.01,-1),xy(p,1.01,-1));
   quad(red,xy(p,0,-1),xy(q,0,-1),xy(q,0,1),xy(p,0,1));
 }
 for(const p of [stations[0],stations[stations.length-1]]){
   quad(dark,xy(p,.19,-1),xy(p,.19,1),xy(p,1,1),xy(p,1,-1));
   quad(red,xy(p,0,-1),xy(p,0,1),xy(p,.19,1),xy(p,.19,-1))
 }
 // Twin pressure tanks, saddles and domes
 for (const s of [-1,1]){
   const z=s*.453;
   for(let i=-2.5;i<3.5;i+=1.5)box(black,i,.525,z,.16,.15,.81);
   drum(mint,.52,.586,z,.405,5.84,true,40);
   for (const x of [-2.4,3.44])ball(mint,x,.586,z,.276,.405,.405,28);
   for (const x of [-2.25,-1.05,.15,1.35,2.55,3.25]) drum(grey,x,.586,z,.41,.024,true,32);
   for (const x of [-1.92,2.91]){
      drum(white,x,.988,z,.15,.14);drum(grey,x,1.08,z,.16,.041);
      drum(orange,x,1.14,z,.055,.093);box(warm,x,1.21,z,.16,.035,.034);
      pipe(ivory,[x,1.11,z],[x,1.11,0],.026)
   }
   box(dark,.49,.589,s*.929,6.76,.08,.12);
   pipe(orange,[-2.96,.849,s*.93],[3.79,.849,s*.93],.027,10);
   for(let i=-2.87;i<3.95;i+=.57)box(grey,i,.728,s*.94,.018,.26,.032);
   for(let i=3.9;i<4.66;i+=.52)drum(dark,i,.605,s*.48,.071,.22);
   // Mooring fittings at the bow
   pipe(black,[5.02,.234,s*.616],[5.1,.301,s*.586],.065,10);
   pipe(dark,[5.06,.201,s*.617],[5.04,.079,s*.608],.026);
   for(let i=-4;i<-.25;i+=.25)box(black,i,.233,s*1.041,.074,.065,.012);
 }
 // Centre catwalk and colour-coded cargo runs
 box(grey,.52,1.049,0,6.9,.04,.252);
 for(const s of [-1,1]){
   pipe(white,[-2.93,1.23,s*.118],[3.97,1.23,s*.118],.007);
   for(let x=-2.91;x<4;x+=.347)pipe(white,[x,1.06,s*.11],[x,1.23,s*.118],.007);
 }
 for(const i of [-1,0,1])pipe(i===0?warm:orange,[-2.93,1.115,.069*i],[3.84,1.115,.069*i],.024,10);
 // Manifold and cargo handling crane
 box(teal,.24,1.012,0,1.09,.069,2.18);
 for(const s of [-1,1]){
    for(const x of [-.12,.06,.24,.42,.6]){
      pipe(x===.24?red:ivory,[x,1.14,s*.09],[x,1.14,s*1.06],.037,10);
      pipe(dark,[x,1.14,s*.98],[x,1.14,s*1.061],.062,10);
      drum(warm,x,1.21,s*.66,.039,.086)
    }
 }
 drum(orange,.67,1.39,0,.092,.72);
 pipe(orange,[.66,1.63,0],[1.6,1.81,.09],.047);
 pipe(grey,[.66,1.82,0],[1.6,1.81,.09],.009);
 pipe(black,[1.58,1.81,.09],[1.58,1.34,.09],.008);
 drum(warm,1.58,1.32,.09,.032,.068);
 // White accommodation block, setbacks, deck rails, wings and glazing
 for(let i=0;i<4;i++){
   let y=.636+i*.304, w=1.54-i*.097, x=-4.08+i*.043;
   box(white,x,y,0,1.258-i*.08,.309,w);
   box(i===0?teal:mint,x,y+.133,0,1.5-i*.093,.036,w+.248);
   for(const s of [-1,1]){
     for(let j=0;j<5;j++)box(black,x+.393-j*.214,y+.02,s*w/2,.093,.098,.018);
     for(let j=0;j<5;j++)box(dark,x+.63-i*.04,y+.024,-.469+j*.23,.019,.095,.128);
     if(i===3)continue;
     pipe(white,[x-.65,y+.263,s*(w/2+.095)],[x+.56,y+.263,s*(w/2+.095)],.007);
     for(let j=0;j<6;j++)box(white,x-.642+.23*j,y+.205,s*(w/2+.095),.009,.12,.01)
   }
 }
 box(white,-3.87,1.777,0,1.32,.076,2.05);
 box(white,-3.789,1.887,0,.87,.205,1.714);
 box(black,-3.763,1.987,0,.858,.145,1.811);
 box(white,-3.77,2.089,0,.986,.071,1.95);
 for(let j=0;j<11;j++)box(white,-3.332,1.983,-.897+j*.179,.033,.169,.021)
 for(let s of [-1,1]){
    for(let x=-4.18;x<-3.29;x+=.212)box(white,x,1.983,s*.905,.026,.159,.022);
    ball(white,-3.81,2.232,s*.66,.103);
    box(mint,-4.9,.701,s*.621,.632,.477,.26);
    ball(orange,-4.95,.949,s*.713,.36,.137,.14);
    pipe(ivory,[-5.35,.65,s*.501],[-5.29,1.26,s*.712],.023);
    pipe(ivory,[-5.29,1.26,s*.712],[-4.65,1.26,s*.712],.014)
 }
 // Stack, radars and signal mast
 box(dark,-4.944,1.421,0,.453,1.262,.557);
 box(orange,-4.944,1.746,0,.471,.29,.57);
 for(let z of [-.16,0,.16])drum(black,-4.91,2.074,z,.065,.18);
 drum(white,-3.83,2.521,0,.031,.811);
 for(let i=0;i<3;i++)box(white,-3.83,2.373+i*.209,0,.056,.037,.76-i*.156);
 box(grey,-3.854,2.47,.212,.094,.117,.064);
 drum(orange,-3.83,2.951,0,.026,.08);
 // Foredeck mooring gear and signal mast
 drum(white,4.962,1.042,0,.028,.823); box(white,4.962,1.295,0,.054,.031,.45);
 pipe(grey,[4.35,.534,0],[4.962,1.224,0],.012);
 box(teal,4.507,.779,0,.346,.428,.42);
 drum(orange,4.507,1.008,0,.108,.037);
 for(const s of [-1,1]) {
   pipe(grey,[4,.542,s*.08],[3.863,1.045,s*.08],.012)
   for(let i=0;i<6;i++)box(mint,4-i*.024,.544+i*.094,0,.051,.018,.175);
 }
 }
 for(const [color,{v,n}] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    const mat=new T.MeshStandardMaterial({color,roughness:.61,metalness:.12,side:T.DoubleSide});
    g.add(new T.Mesh(geo,mat));
 }
 return g;
}
// Software path for browsers without WebGL. The camera and triangle batches
// are shared with the GPU path. Store the two lighting directions once and
// project each vertex per frame, with a depth buffer for correct occlusion.
export function software(canvas,model,maxWidth=1024,maxHeight=660) {
 const ctx=canvas.getContext("2d",{alpha:true});
 if(!ctx)throw Error("A drawing surface is unavailable");
 let w,h,pixels,depth,dpr=1;
 const groups=model.children.map(({geometry,material})=>{
   const p=geometry.attributes.position.array,n=geometry.attributes.normal.array;
   const light=new Float32Array(p.length/3*2),screen=new Float32Array(p.length/3*4);
   for(let k=0;k<n.length;k+=3)for(const sign of [1,-1]){
     const x=n[k]*sign,y=n[k+1]*sign,z=n[k+2]*sign;
     const power=.45+.14*y+.10*Math.max(0,3*x+6*y+4*z)+.081*Math.max(0,-2*x+4*y-6*z)+.037*Math.max(0,-8*x+z);
     light[k/3*2+(sign<0?1:0)]=Math.sqrt(power);
   }
   const rgb=material.color.clone().convertLinearToSRGB();
   return {p,n,light,screen,r:rgb.r*255,g:rgb.g*255,b:rgb.b*255}
 });
 function raster({p,n,light,screen:s,r,g,b},a,eye,rgba){
   for(let k=0,o=0,l=0;k<p.length;k+=3,o+=4,l+=2){
     const x=p[k],y=p[k+1],z=p[k+2],d=a[3]*x+a[7]*y+a[11]*z+a[15];
     s[o]=(1+(a[0]*x+a[4]*y+a[8]*z+a[12])/d)*w*.5;
     s[o+1]=(1-(a[1]*x+a[5]*y+a[9]*z+a[13])/d)*h*.5;
     s[o+2]=1/d;
     s[o+3]=light[l+(((eye.x-x)*n[k]+(eye.y-y)*n[k+1]+(eye.z-z)*n[k+2]<0)?1:0)];
   }
   for(let k=0;k<s.length;k+=12){
     const az=s[k+2],bz=s[k+6],cz=s[k+10];
     if(az<=0||bz<=0||cz<=0||az>10||bz>10||cz>10)continue;
     const ax=s[k],ay=s[k+1],bx=s[k+4],by=s[k+5],cx=s[k+8],cy=s[k+9];
     const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
     if(x0>x1)continue;
     const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
     if(y0>y1)continue;
     const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
     if(Math.abs(den)<1e-6)continue;
     const du=(by-cy)/den,dv=(cy-ay)/den,uu=(cx-bx)/den,vv=(ax-cx)/den;
     const al=s[k+3],bl=s[k+7],cl=s[k+11];
     for(let y=y0;y<=y1;y++){
       let u=(x0-cx)*du+(y-cy)*uu,v=(x0-cx)*dv+(y-cy)*vv;
       for(let x=x0,o=y*w+x0;x<=x1;x++,o++,u+=du,v+=dv){
         if(u<0||v<0||u+v>1)continue;
         const d=cz+u*(az-cz)+v*(bz-cz);
         if(d<=depth[o])continue;
         depth[o]=d;
         const t=cl+u*(al-cl)+v*(bl-cl),offset=o*4;
         rgba[offset]=t*r;rgba[offset+1]=t*g;rgba[offset+2]=t*b;rgba[offset+3]=255;
       }
     }
   }
 }
 return {
   setPixelRatio(value){dpr=Math.max(1.45,value)},
   setSize(width,height){
     const factor=Math.min(dpr,maxWidth/width,maxHeight/height);
     w=canvas.width=Math.max(1,Math.round(width*factor));
     h=canvas.height=Math.max(1,Math.round(height*factor));
     pixels=ctx.createImageData(w,h);depth=new Float32Array(w*h);
   },
   render(scene,camera){
     if(!pixels)return;
     camera.updateMatrixWorld();
     const matrix=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements;
     depth.fill(0);pixels.data.fill(0);
     for(const group of groups)raster(group,matrix,camera.position,pixels.data);
     ctx.putImageData(pixels,0,0)
   },
   dispose(){pixels=depth=null;groups.length=0}
 };
}
/** @param {((coords: [number,number,boolean][])=>void)|null} [onPins] */
export function mount(canvas, onError, stage=1, onPins=null, custom=null){
 let webgl;
 try{webgl=canvas.getContext("webgl2",{antialias:true,alpha:true,powerPreference:"low-power"})}catch{}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,150),model=custom?.model??ship(stage);
 const viewpoints=custom?.views??shots[stage],markers=custom?.pins??pins[stage];
 const renderer=webgl?new T.WebGLRenderer({canvas,context:webgl,alpha:true,antialias:true})
   :custom ? software(canvas,model,1920,1350) : software(canvas,model);
 if(!custom)renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
 scene.add(model,new T.HemisphereLight(0xe7f8ff,0x8bbac5,1.34));
 function sun(c,n,x,y,z){const l=new T.DirectionalLight(c,n);l.position.set(x,y,z);scene.add(l)}
 sun(0xffe6c5,2.61,3,6,4);sun(0x84d4ff,2.21,-2,4,-6);sun(0xc8dcff,.64,-8,0,1);
 let [yaw,el,zoom,targetX,targetY,targetZ]=viewpoints[0],turn=false,frame=0,visible=true,focus=0;
 const points=markers.map(p=>new V(...p));
 let flight=0,lastView;
 // A lens over the physical camera lets users magnify a detail without
 // pushing the camera through it. Project markers through the same lens.
 let lens={x:0,y:0,zoom:1};
 function applyLens(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const {x,y,zoom:z}=lens,edge=(1-1/z)/2;
   cam.setViewOffset(w,h,(x+edge)*w,(y+edge)*h,w/z,h/z);
 }
 function distance(){
   // Reframe the full model continuously during orbit. A fixed camera
   // radius clips off-centre models in profile and tall scenes from above.
   let r=(custom?Math.max(16.36,22.896/cam.aspect):Math.max(12.75,23.4/cam.aspect))/zoom;
   if(focus===0){
      const sy=Math.sin(yaw),cy=Math.cos(yaw),se=Math.sin(el),ce=Math.cos(el);
      const fy=1/(Math.tan(cam.fov*Math.PI/360)*.919),fx=fy/cam.aspect;
      let fit=0;
      for(const child of model.children){
        const pos=child.geometry.attributes.position.array;
        for(let j=0;j<pos.length;j+=3){
          const x=pos[j]-targetX,y=pos[j+1]-targetY,z=pos[j+2]-targetZ;
          const ahead=x*sy+z*cy;
          const needed=ahead*ce+y*se+Math.max(Math.abs(x*cy-z*sy)*fx,Math.abs(y*ce-ahead*se)*fy);
          if(needed>fit)fit=needed;
        }
      }
      r=custom ? (Math.max(.1,fit)*viewpoints[0][2]/zoom) : Math.max(r,fit*viewpoints[0][2]/zoom)
   }
   return r
 }
 function draw(view=[yaw,el,distance(),targetX,targetY,targetZ]){
   lastView=view
   const [a,b,r,x,y,z]=view
   cam.position.set(x+Math.sin(a)*Math.cos(b)*r,y+Math.sin(b)*r,z+Math.cos(a)*Math.cos(b)*r);
   cam.lookAt(x,y,z);renderer.render(scene,cam);
   if(onPins)onPins(points.map(point=>{
     const v=point.clone().project(cam);
     return [(v.x+1)*50,(1-v.y)*50,Math.abs(v.z)<1]
   }));
 }
 // Interpolate the actual camera distance, including the orbit's automatic
 // framing. Always approach the chosen detail along the shorter arc.
 function cancelFlight(){
   if(flight)cancelAnimationFrame(flight)
   flight=0
 }
 function approach(from,to){
   const d=to[0]-from[0],arc=Math.atan2(Math.sin(d),Math.cos(d))
   const start=performance.now()
   function tick(now){
     const t=Math.min(1,Math.max(0,(now-start)/480))
     if(t===1){flight=0;draw(to);return}
     const f=t*t*(3-2*t)
     draw(from.map((v,i)=>v+f*(i===0?arc:to[i]-v)))
     flight=requestAnimationFrame(tick)
   }
   flight=requestAnimationFrame(tick)
 }
 function resize(){
   cancelFlight()
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   if(custom){
     const dpr=Math.min(2.45,Math.max(1.5,window.devicePixelRatio||1),3500/w,2800/h,Math.sqrt(5400000/(w*h)));
     renderer.setPixelRatio(dpr);
     applyLens();
   }else{cam.aspect=w/h;cam.updateProjectionMatrix()}
   renderer.setSize(w,h,false);draw();
 }
 const lost=e=>{e.preventDefault();cancelFlight();turn=false;onError()};
 canvas.addEventListener('webglcontextlost',lost);
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 let prev=0;
 function auto(t){frame=0;if(!visible||!turn)return;if(t-prev>=33){yaw+=Math.min(55,t-prev)*.00025;prev=t;draw()}frame=requestAnimationFrame(auto)}
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&turn&&!frame)frame=requestAnimationFrame(auto)});io.observe(canvas)
 return {
   lens(value){
     lens=value;applyLens();
     if(lastView)draw(lastView)
   },
   preset(which,animate=!!webgl){
      cancelFlight()
      const moved=which!==focus
      focus=which;
      [yaw,el,zoom,targetX,targetY,targetZ]=viewpoints[which]
      if(custom&&animate&&visible&&lastView&&(which||moved)&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
        approach(lastView,[yaw,el,distance(),targetX,targetY,targetZ])
      }else draw()
   },
   rotate(dx,dy,dz=1){cancelFlight();yaw+=dx;el=Math.max(.065,Math.min(1.44,el+dy));zoom=custom?Math.max(.55,Math.min(5,zoom*dz)):Math.min(3,Math.max(.8,zoom*dz));draw()},
   spin(on){if(on)cancelFlight();turn=on;if(visible&&on&&!frame)frame=requestAnimationFrame(auto)},
   dispose(){
     cancelFlight();io.disconnect();ro.disconnect();cancelAnimationFrame(frame);canvas.removeEventListener('webglcontextlost',lost);
     for(const child of model.children){child.geometry.dispose();child.material.dispose()}
     renderer.dispose();
   }
 }
}
