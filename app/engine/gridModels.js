// HYSON concept models. World axes are +Y up, +Z towards the front of each exhibit.
// The same geometry is used for the overview, detail views and pointer controls.
export function gridModels(id,tools){
 const {box,drum,ball,pipe,quad,tilt}=tools
 const night=0x102633, petrol=0x045963, teal=0x038483, ice=0xddede9, bright=0xfffdf2,
       coal=0x0a1721, grey=0x708990, steel=0xb3c5c6, orange=0xfa772c, copper=0xc94b1d,
       charcoal=0x283d48, yellow=0xffbe3a, mint=0x59e1c0, mark=0xf64932
 const signs=[-1,1]
 function route(c,r,...pts){
  for(let i=1;i<pts.length;i++)pipe(c,pts[i-1],pts[i],r,8)
 }
 function front(c,x,y,z,r,d,segments=20){
  pipe(c,[x,y,z-d/2],[x,y,z+d/2],r,segments)
 }
 // Recessed bottom edge, fine trim, and chamfered corners.
 function slab(c,y,h,w,d,b){
  const x=w/2,z=d/2
  box(c,0,y,0,w-2*b,h,d)
  for(const s of signs){
   box(c,s*(x-b/2),y,0,b,h,d-2*b)
   for(const t of signs){
    const point=(i,j,v)=>[s*(x-b+i),y+v*h/2,t*(z-b+j)]
    const top=[point(0,0,1),point(0,b,1),point(b,0,1),point(b/2,0,1)]
    const low=top.map(([x,y,z])=>[x,y-h,z])
    const edge=[top[1],low[1],low[2],top[2]]
    if(s*t<0){top.reverse();low.reverse();edge.reverse()}
    quad(c,...top);quad(c,...low.reverse());quad(c,...edge)
   }
  }
 }
 function base(w,d,c){
  slab(night,-.47,.13,w-.55,d-.55,.20)
  slab(teal,-.39,.064,w-.24,d-.24,.22)
  slab(night,-.233,.26,w,d,.26)
  slab(petrol,-.084,.042,w,d,.26)
  slab(c,-.032,.066,w,d,.26)
  box(orange,0,-.209,d/2+.004,1.44,.048,.015)
  for(const s of signs){
   box(steel,s*(w/2-.85),-.224,d/2+.004,.62,.042,.015)
   for(const t of signs)drum(grey,s*(w/2-.26),.009,t*(d/2-.26),.052,.018,false,10)
  }
 }
 function pad(x,z,w,d){
  box(grey,x,.028,z,w+.10,.052,d+.10)
  box(ice,x,.078,z,w,.073,d)
  box(0x738689,x,.118,z,w-.22,.024,d-.2)
 }
 if(id==='power'){
  base(11,7.4,0xa4b8b9)
  // Solar racks with rails, cell lines and paired supports.
  box(0x648872,-2.32,.03,.05,5.48,.066,6.15)
  for(const s of signs){
   box(ice,-2.32+s*2.79,.064,.05,.094,.126,6.41)
   box(ice,-2.32,.064,.05+s*3.15,5.55,.126,.10)
  }
  const slope=.39,ca=Math.cos(slope),sa=Math.sin(slope)
  for(let j=0;j<3;j++){
   const row=(j-1)*1.89+.06
   box(0x426f62,-2.32,.067,row-.1,5.13,.01,1.16)
   for(let i=0;i<4;i++){
    const x=-4.575+1.5*i
    box(steel,x,.118,row,.20,.11,1.1)
    for(const s of signs)box(charcoal,x,.477-s*.097,row+s*.435,.065,.62-s*.35,.068)
    tilt(grey,x,.733,row,.086,.08,1.34,slope)
   }
   for(const s of signs)tilt(steel,-2.32,.75-sa*.46*s,row+ca*.46*s,5.35,.07,.065,slope)
   function cell(c,x,h,z,w,t,d){
    tilt(c,x,.823+h*ca-z*sa,row+z*ca+h*sa,w,t,d,slope)
   }
   cell(ice,-2.32,0,0,5.46,.062,1.648)
   cell(0x164577,-2.32,.032,0,5.414,.024,1.596)
   for(let i=1;i<24;i++){
    cell(i%4===0?ice:0x578bb4,-5.024+i*.22533,.048,0,i%4===0?.027:.009,.012,1.60)
   }
   for(let i=1;i<8;i++)cell(i===4?steel:0x6997ba,-2.32,.051,-.8+.2*i,5.40,.011,.009)
  }
  // Electrical ducting, cabinet and service routes.
  for(const s of signs)box(bright,.884,.014,.10,.034,.026,6.61)
  box(orange,.701,.015,.1,.053,.027,6.61)
  for(const z of [-1.84,.06,1.95]){
   box(petrol,-.058,.243,z+.62,1.45,.09,.109)
   box(petrol,.61,.14,z+.62,.109,.24,.109)
  }
  box(petrol,2.61,.015,.512,3.86,.028,.076)
  box(petrol,1.48,.015,1,.084,.028,1.01)
  box(petrol,4.41,.018,.032,.084,.028,.98)
  box(orange,.702,.016,3.39,4.64,.028,.048)
  box(charcoal,4.51,.43,.59,.53,.83,.43)
  box(ice,4.51,.64,.63,.52,.73,.45)
  box(teal,4.51,1.02,.63,.59,.055,.52)
  for(let i=0;i<3;i++)box(petrol,4.51,.715-i*.065,.864,.34,.03,.02)
  // Insulated energy storage module on its concrete bed.
  pad(2.96,2.052,3.83,1.82)
  box(charcoal,2.96,.209,2.052,3.54,.16,1.49)
  box(ice,2.96,1.054,2.052,3.53,1.56,1.44)
  box(teal,2.96,1.814,2.052,3.58,.135,1.49)
  box(bright,2.96,1.91,2.052,3.54,.065,1.45)
  for(let i=0;i<6;i++){
   const x=1.535+i*.57
   box(grey,x,1.032,2.783,.534,1.35,.041)
   box(bright,x,1.032,2.801,.506,1.32,.026)
   box(petrol,x,1.53,2.822,.28,.09,.021)
   box(teal,x,1.53,2.839,.094,.046,.019)
   box(charcoal,x+.154,1.056,2.838,.034,.255,.044)
   for(let v=0;v<5;v++)box(grey,x,.484+.057*v,2.82,.358,.022,.022)
   box(steel,x,1.957,2.052,.04,.032,1.266)
   box(teal,x,.997,1.32,.045,1.388,.046)
  }
  for(const s of signs){
   const x=2.96+s*1.8
   box(steel,x,1.05,2.048,.125,1.29,.997)
   box(charcoal,x+s*.072,1.066,2.048,.036,1.13,.92)
   for(let v=0;v<12;v++)box(grey,x+s*.096,.57+.09*v,2.048,.049,.027,.86)
  }
  // Paired dispatchable generator sets.
  for(let k=0;k<2;k++){
   const x=2.084+2.048*k
   pad(x,-.57,1.845,1.19)
   box(charcoal,x,.23,-.57,1.73,.21,1.082)
   box(orange,x,.754,-.57,1.696,.868,1.034)
   box(copper,x,1.178,-.57,1.75,.085,1.087)
   box(yellow,x,1.224,-.57,1.735,.018,1.079)
   for(const s of signs){
    const z=-.57+s*.527
    box(charcoal,x-.50,.755,z,.515,.661,.036)
    for(let i=0;i<9;i++)box(grey,x-.5,.484+i*.067,z+s*.021,.49,.024,.023)
    box(copper,x+.257,.754,z,.897,.718,.03)
    box(orange,x+.257,.754,z+s*.016,.855,.672,.022)
    box(night,x+.20,.815,z+s*.04,.325,.214,.029)
    box(mint,x+.20,.846,z+s*.061,.24,.086,.02)
    box(night,x+.55,.734,z+s*.043,.044,.247,.03)
    for(let i=0;i<7;i++)box(night,x+s*.851,.553+.061*i,-.59,.019,.027,.684)
   }
   drum(night,x-.45,1.238,-.57,.262,.043,false,16)
   for(let i=0;i<6;i++)box(steel,x-.45,1.265,-.766+.076*i,.373,.018,.021)
   drum(charcoal,x+.46,1.356,-.887,.061,.301,false,10)
   drum(steel,x+.46,1.52,-.887,.102,.043,false,10)
  }
  // A separate horizontal pressure vessel with domed ends and telemetry.
  pad(3.08,-2.467,3.76,1.615)
  const tankY=1.012,tankZ=-2.467
  drum(bright,3.08,tankY,tankZ,.59,2.57,true,26)
  for(const s of signs){
   const x=3.08+s*.866
   ball(bright,3.08+s*1.285,tankY,tankZ,.347,.59,.59,18)
   box(petrol,x,.37,tankZ,.235,.524,.953)
   drum(grey,x,tankY,tankZ,.606,.064,true,26)
   drum(orange,3.08+1.183*s,tankY,tankZ,.597,.085,true,26)
   box(orange,3.08+1.72*s,.434,-1.774,.07,.632,.07)
  }
  drum(grey,3.08,1.623,tankZ,.146,.142)
  drum(teal,3.08,1.711,tankZ,.194,.052)
  box(night,3.08,1.831,tankZ,.229,.216,.161)
  box(mint,3.08,1.84,tankZ+.086,.166,.109,.023)
  route(copper,.038,[3.63,1.556,tankZ],[3.63,1.76,tankZ],[4.847,1.76,tankZ],[4.847,.20,tankZ],[4.847,.2,-1.071])
  for(const x of [1.39,4.8])box(orange,x,.435,-3.127,.07,.632,.07)
  box(orange,3.08,.736,-3.127,3.51,.037,.036)
  // Layered palm fronds with a central ridge.
  function palm(x,z,sz){
   const h=2.33*sz
   drum(0x544932,x,h/2,z,.056*sz,h,false,8)
   drum(0x4d7656,x,.103,z,.27*sz,.194,false,10)
   for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9
    function pt(r,y,w){return [x+(Math.cos(a)*r+Math.sin(a)*w)*sz,h+y*sz,z+(Math.sin(a)*r-Math.cos(a)*w)*sz]}
    const lift=i%2===0?.32:.10
    for(const s of signs){
     const ridge=pt(.38,lift,0),side=pt(.38,lift-.067,s*.122),start=pt(0,0,0),end=pt(.861,2*lift-.577,0)
     const color=s===1?0x317052:0x549364
     quad(color,start,side,end,ridge)
     quad(color,ridge,end,side,start)
    }
   }
  }
  palm(-4.83,-2.91,1.21)
  palm(-4.01,-3.24,.94)
  palm(-4.97,2.998,.738)
  return {
   views:[[.375,.687,.917,0,.49,.10],[-.43,.755,1.586,-2.28,.68,.14],
    [.585,.345,2.5,2.94,1.0,2.04],[.7,.584,2.03,3.2,.97,-1.38]],
   pins:[[-2.59,1.025,.082],[3.19,1.75,2.444],[3.66,1.558,-1.972]]
  }
 }
 if(id==='verify'){
  base(10.28,6.44,0x9eb6ba)
  // Desk. A rugged tablet leans on its stand with the case queue in view.
  const x0=-1.808,y0=2.367,z0=-1.461,rx=-.282,cs=Math.cos(rx),sn=Math.sin(rx)
  function local(x,y,z){
   return [x0+x,y0+y*cs-z*sn,z0+y*sn+z*cs]
  }
  function panel(c,x,y,z,w,h,d){
   tilt(c,...local(x,y,z),w,h,d,rx)
  }
  function dot(c,x,y,z,r,h,n=16){
   pipe(c,local(x,y,z-h/2),local(x,y,z+h/2),r,n)
  }
  function screen(c,x,y,z,w,h,d,r){
   panel(c,x,y,z,w-2*r,h,d)
   for(const s of signs){
    panel(c,x+(w-r)*s/2,y,z,r,h-2*r,d)
    for(const t of signs)dot(c,x+s*(w/2-r),y+t*(h/2-r),z,r,d)
   }
  }
  box(grey,x0,.039,-1.76,5.8,.074,2.241)
  box(night,x0,.119,-1.755,5.82,.119,2.161)
  box(teal,x0,.21,-.808,5.723,.078,.265)
  for(const s of signs){
   tilt(night,x0+1.9*s,1.301,-2.098,.28,2.57,.23,.464)
   box(charcoal,x0+1.919*s,.294,-.654,.50,.342,.242)
  }
  screen(night,0,0,0,5.794,4.442,.313,.26)
  screen(0x395364,0,0,.132,5.699,4.347,.116,.22)
  screen(coal,0,0,.193,5.54,4.185,.049,.18)
  for(const s of signs){
   for(const t of signs){
    const x=2.663*s,y=1.989*t
    screen(0x19313e,x,y,.017,.499,.493,.418,.181)
    dot(grey,x,y,.235,.053,.022,8)
    dot(coal,x,y,.25,.028,.009,6)
    panel(orange,2.914*s,1.505*t,0,.056,.344,.192)
   }
   for(let n=-3;n<=3;n++)panel(0x08151e,s*2.864,n*.229,.186,.061,.095,.079)
  }
  panel(orange,-1.834,2.254,-.013,.646,.071,.124)
  panel(teal,-.856,2.254,-.013,.552,.071,.124)
  dot(0x1a4457,0,1.957,.229,.063,.023)
  dot(0x41667a,0,1.957,.248,.035,.016)
  panel(grey,0,-1.963,.228,.71,.045,.021)
  screen(0x084354,0,0,.221,5.101,3.647,.034,.084)
  // Handle the graphic elements as relief, so the same screen works from every view.
  for(let n=0;n<3;n++)dot([mint,ice,orange][n],-2.235+n*.193,1.525,.252,.055,.023,10)
  panel(0x87b8bb,-.796,1.519,.254,1.404,.085,.021)
  for(let n=0;n<4;n++)panel(ice,1.593+n*.083,1.484+n*.023,.254,.042,.054+n*.046,.021)
  panel(ice,2.137,1.536,.255,.374,.167,.024)
  panel(teal,2.139,1.536,.272,.314,.112,.016)
  panel(mint,2.079,1.536,.284,.18,.089,.009)
  panel(ice,2.349,1.536,.268,.04,.078,.027)
  screen(0x0b2e40,-1.435,-.143,.255,1.881,2.805,.031,.094)
  dot(teal,-1.45,.214,.291,.727,.036,40)
  dot(ice,-1.45,.214,.314,.64,.027,40)
  dot(night,-1.45,.214,.333,.57,.018,40)
  for(let n=0;n<12;n++){
   const a=n*Math.PI/6
   dot(steel,-1.45+.477*Math.cos(a),.214+.477*Math.sin(a),.353,n%3===0?.037:.023,.019,6)
  }
  route(bright,.035,local(-1.45,.557,.368),local(-1.45,.214,.368),local(-1.16,.072,.368))
  dot(orange,-1.45,.214,.399,.064,.021,10)
  panel(ice,-1.45,-.791,.301,1.285,.064,.048)
  panel(orange,-1.657,-.791,.329,.871,.094,.032)
  panel(0x80acb0,-1.640,-1.158,.301,.904,.053,.048)
  panel(0x80acb0,-1.827,-1.338,.301,.526,.053,.048)
  for(let i=0;i<3;i++){
   const y=.801-.927*i
   screen(i<2?bright:0xbfdcda,1.04,y,.267,2.65,.789,.045,.08)
   dot(i<2?teal:orange,.104,y,.305,.217,.049,18)
   if(i<2){
    route(bright,.034,local(-.017,y+.019,.351),local(.079,y-.081,.351),local(.237,y+.087,.351))
   }else{
    panel(night,.104,y+.046,.346,.055,.148,.045)
    dot(night,.104,y-.104,.35,.031,.039,8)
   }
   panel(petrol,1.264-.15*i,y+.093,.306,1.491-.30*i,.09,.032)
   panel(grey,1.021,y-.118,.305,1.006,.045,.032)
   panel(grey,1.791,y-.118,.305,.226,.045,.032)
  }

  // Proof. Inspection camera, physical scale ticket and pen.
  const x=-2.68
  box(grey,x,.043,1.426,3.16,.076,1.19)
  box(coal,x,.931,1.342,2.9,1.664,.99)
  box(charcoal,x,.959,1.342,3.02,1.399,1.046)
  box(night,x,1.691,1.342,2.992,.224,1.028)
  box(coal,x-.131,1.924,1.326,1.175,.373,.773)
  box(steel,x-.131,2.128,1.326,.767,.041,.473)
  box(ice,x-.131,1.945,1.724,.705,.145,.044)
  box(night,x-.131,1.945,.917,.426,.238,.06)
  box(0x226079,x-.131,1.945,.875,.326,.172,.043)
  for(const s of signs){
   drum(grey,x+s*1.028,1.854,1.312,.283,.155,false,20)
   drum(night,x+s*1.028,1.942,1.312,.245,.067,false,20)
   drum(s===1?orange:teal,x+s*1.028,1.979,1.312,.175,.03,false,18)
   box(steel,x+s*1.534,1.514,1.341,.065,.149,.26)
   box(charcoal,x+s*1.57,1.514,1.341,.033,.061,.14)
   front(steel,x+s*1.307,.472,1.885,.049,.048,8)
  }
  box(coal,x-1.19,.941,1.957,.487,1.28,.266)
  for(let i=0;i<8;i++)box(charcoal,x-1.19,.463+i*.131,2.102,.404,.045,.025)
  box(orange,x+1.19,1.443,1.88,.313,.056,.039)
  box(teal,x+1.19,1.299,1.88,.257,.057,.039)
  front(mark,x+.804,1.672,1.886,.063,.052,10)
  front(steel,x,.956,1.918,.806,.106,32)
  front(coal,x,.956,2.096,.771,.341,32)
  front(copper,x,.956,2.24,.782,.051,32)
  front(charcoal,x,.956,2.436,.749,.36,32)
  for(let i=0;i<28;i++){
   const a=i*Math.PI/14
   tilt(coal,x+.747*Math.sin(a),.956+.747*Math.cos(a),2.419,.087,.055,.246,0,0,-a)
  }
  const rings=[[coal,.763],[teal,.697],[night,.671],[grey,.607],[coal,.576],[0x25586f,.495],[0x0c3848,.394],[0x052031,.272]]
  for(let i=0;i<rings.length;i++)front(rings[i][0],x,.956,2.631+i*.026,rings[i][1],.038,36)
  front(0x8ac1bd,x-.155,1.167,2.844,.089,.022,16)
  front(0x578798,x-.064,1.249,2.844,.032,.018,10)
  box(steel,x,.928,.79,2.369,1.18,.049)
  box(0x133243,x,.928,.751,2.288,1.088,.04)
  const slip=.279
  box(grey,slip,.023,1.64,2.06,.04,2.34)
  box(petrol,slip,.074,1.64,1.98,.084,2.295)
  box(ice,slip,.13,1.627,1.88,.038,2.171)
  box(bright,slip,.156,1.608,1.89,.022,2.176)
  box(steel,slip,.184,.565,.898,.061,.183)
  box(grey,slip,.209,.66,.804,.085,.063)
  box(teal,slip-.228,.185,.924,1.1,.031,.099)
  for(let i=0;i<5;i++){
   box(0x516c7c,slip-.306,.184,1.2+i*.174,.95,.025,.052)
   box(night,slip+.53,.184,1.2+i*.174,.421,.025,.052)
  }
  for(let i=0;i<23;i++)box(coal,slip-.725+i*.065,.183,2.35,.021+(i*7%5)*.006,.024,.365)
  drum(orange,slip+.53,.215,1.831,.236,.084,false,18)
  route(bright,.026,[slip+.396,.269,1.835],[slip+.497,.269,1.912],[slip+.648,.269,1.752])
  pipe(night,[1.598,.112,.763],[1.598,.112,2.366],.085,12)
  pipe(orange,[1.598,.112,.514],[1.598,.112,.795],.092,12)
  pipe(steel,[1.598,.112,2.364],[1.598,.112,2.607],.069,12)
  pipe(coal,[1.598,.112,2.605],[1.598,.112,2.678],.042,12)
  // Ledger. Three bound volumes and a brass lock on the archive.
  const cx=3.15
  box(grey,cx,.061,-.595,2.98,.114,3.43)
  for(let i=0;i<3;i++){
   const y=.509+i*.809,bx=cx+(i===1?.074:0),bz=-.595-(i===0?.109:0)
   const jacket=[night,teal,petrol][i]
   box(jacket,bx,y-.334,bz,2.871,.118,3.253)
   box(jacket,bx,y+.334,bz,2.871,.118,3.253)
   box(ice,bx,y,bz,2.763,.564,3.11)
   for(let j=0;j<4;j++)box(j%2===1?steel:bright,bx,y-.191+j*.125,bz,2.779,.028,3.119)
   box(jacket,bx,y,bz+1.575,2.872,.741,.112)
   box(steel,bx-.33,y,bz+1.649,1.306,.408,.058)
   box(bright,bx-.33,y,bz+1.685,1.194,.342,.034)
   box(teal,bx-.474,y+.064,bz+1.713,.712,.06,.033)
   box(grey,bx-.288,y-.061,bz+1.713,1.086,.038,.033)
   box(orange,bx-1.132,y,bz+1.643,.093,.697,.028)
   front(steel,bx+.96,y,bz+1.659,.223,.066,20)
   front(coal,bx+.96,y,bz+1.696,.155,.038,20)
  }
  // Arched steel shackle and enamel verification badge.
  box(night,cx,2.568,-.502,1.688,.111,1.017)
  box(orange,cx,3.202,-.492,1.626,1.212,.883)
  box(yellow,cx,3.218,-.013,1.581,1.147,.082)
  for(const s of signs){
   drum(steel,cx+s*.508,4.061,-.492,.116,.549,false,16)
   drum(copper,cx+s*.508,3.844,-.492,.159,.084,false,14)
  }
  for(let i=0;i<12;i++){
   const arc=a=>[cx+.508*Math.cos(a),4.331+.508*Math.sin(a),-.492]
   pipe(ice,arc(i*Math.PI/12),arc((i+1)*Math.PI/12),.116,14)
   if(i)ball(ice,...arc(i*Math.PI/12),.114,.114,.114,8)
  }
  front(petrol,cx,3.208,.063,.416,.089,26)
  route(bright,.046,[cx-.227,3.22,.122],[cx-.062,3.053,.122],[cx+.239,3.374,.122])
  return {
   views:[[.348,.454,.976,0,1.77,0],[-.155,.305,1.738,-1.805,2.43,-1.34],
    [.284,.596,1.858,-1.232,.875,1.847],[.506,.411,1.562,3.11,2.216,-.519]],
   pins:[[-1.06,3.191,-1.134],[-2.344,1.67,2.465],[3.207,3.411,.155]]
  }
 }
 throw new RangeError('Unknown exhibit')
}
