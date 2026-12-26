// Concept models for Hyson Chain and IQ. Instrument displays are illustrative.
export function digitalModels(id, tools) {
 const {box,drum,ball,pipe,quad,tilt}=tools
 const pi=Math.PI
 const navy=0x092937, ink=0x041725, grey=0x476572, metal=0x97afb4, chrome=0xd6e5df,
  porcelain=0xe9eae3, ivory=0xfffcf1, teak=0x036f72, sea=0x12b8ab, mint=0x9beed9,
  orange=0xff702f, gold=0xffbe59, darkGold=0xbb652c, glass=0x103e52, carbon=0x1f3642
 function trace(c,r,pts,n=6) {
  for(let i=1;i<pts.length;i++)pipe(c,pts[i-1],pts[i],r,n)
 }
 // The local XY plane lies on the face of an instrument.
 function face(x,y,z,rx=0,ry=0){
  const A=Math.cos(rx), B=Math.sin(rx), C=Math.cos(ry), D=Math.sin(ry)
  function p(a,b,h=0){
   const u=C*h-D*a
   return [x+C*a+D*h,y+A*b-B*u,z+B*b+A*u]
  }
  function rect(c,a,b,h,w,t,d){tilt(c,...p(a,b,h),w,t,d,rx,ry,0)}
  function line(c,h,r,...points){trace(c,r,points.map(q=>p(...q,h)))}
  function disc(c,a,b,h,r,d,n=16){pipe(c,p(a,b,h-d/2),p(a,b,h+d/2),r,n)}
  // Rounded injection-moulded shell with flat planar caps and radiused corners.
  function shell(c,a,b,h,w,t,d,r=.1,n=3) {
   const loops=[]
   for(let s=0;s<4;s++) {
    const cx=a+(w/2-r)*(s===0||s===3?1:-1), cy=b+(t/2-r)*(s<2?1:-1)
    for(let j=0;j<=n;j++) {
     const angle=(s+j/n)*pi/2
     loops.push([cx+r*Math.cos(angle),cy+r*Math.sin(angle)])
    }
   }
   const lower=loops.map(q=>p(...q,h-d/2)),upper=loops.map(q=>p(...q,h+d/2))
   const count=loops.length
   for(let i=0;i<count;i++) {
    const j=(i+1)%count
    quad(c,lower[i],lower[j],upper[j],upper[i])
   }
   for(let i=1;i<count-1;i+=2){
    quad(c,upper[0],upper[i],upper[i+1],upper[i+2])
    quad(c,lower[0],lower[i+2],lower[i+1],lower[i])
   }
  }
  return {p,rect,shell,line,disc}
 }
 const floor=face(0,0,0,-pi/2)
 function deck(w,d) {
  floor.shell(ink,0,0,-.38,w-.5,d-.5,.16,.35)
  floor.shell(teak,0,0,-.282,w-.28,d-.28,.075,.35)
  floor.shell(navy,0,0,-.14,w,d,.26,.41)
  floor.shell(metal,0,0,-.013,w-.05,d-.05,.035,.38)
  floor.shell(0xb7c9c9,0,0,.015,w-.13,d-.13,.03,.34)
  for(const s of [-1,1]){
   for(const j of [-1,1]) {
    drum(grey,s*(w/2-.36),.037,j*(d/2-.36),.073,.015)
    box(ink,s*(w/2-.36),.048,j*(d/2-.36),.085,.012,.018)
   }
   for(let i=0;i<7;i++)box(grey,s*(w/2-.68-i*.15),-.117,d/2,.07,.032,.012)
   box(orange,s*w/2,-.145,0,.018,.068,d*.38)
  }
  box(teak,0,-.12,d/2,2.5,.055,.02)
  box(orange,-1.02,-.12,d/2+.018,.46,.055,.02)
 }
 function base(x,z,w,d,y){
  floor.shell(grey,x,-z,.055,w+.15,d+.15,.05,.23)
  floor.shell(navy,x,-z,y/2+.02,w,d,y-.08,.19)
  floor.shell(chrome,x,-z,y-.032,w-.1,d-.1,.066,.14)
 }
 if(id==='chain'){
  deck(11.85,6.25)
  // Raised card terminal with printer, receipt, chip card and a recessed keypad.
  base(-3.8,0,3.08,4.46,.23)
  floor.shell(carbon,-3.8,.1,.32,2.49,3.66,.2,.28)
  for(const s of [-1,1]){
   box(grey,-3.8+s*.84,1.27,-.49,.22,1.93,1.71)
   box(ink,-3.8+s*.84,2.18,-.86,.13,1.48,.7)
  }
  const t=face(-3.8,2.82,0,-.78)
  t.shell(ink,0,0,0,2.45,4.45,.58,.28)
  t.shell(sea,0,0,.306,2.42,4.41,.058,.26)
  t.shell(carbon,0,0,.432,2.39,4.38,.204,.245)
  t.shell(ink,0,.804,.546,2.118,1.894,.042,.17)
  t.rect(teak,0,.813,.577,1.889,1.609,.027)
  t.disc(mint,0,.98,.603,.455,.035,28)
  t.line(teak,.642,.068,[-.26,1],[-.075,.817],[.265,1.173])
  for(const s of [-1,1])t.disc(teak,s<0?-.254:.255,s<0?1.002:1.17,.645,.067,.07,10)
  t.rect(sea,0,.26,.606,1.05,.044,.016)
  t.rect(mint,0,.26,.62,.61,.044,.016)
  t.rect(ink,0,1.963,.552,1.69,.105,.058)
  t.rect(porcelain,0,2.36,.571,1.346,.83,.035)
  for(let i=0;i<5;i++)t.rect(grey,-.052*(i%3),2.11+.122*i,.597,1.068-.10*(i%3),.042,.014)
  t.shell(ink,0,-1.129,.545,2.146,1.774,.055,.146)
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
   const a=(col-1.5)*.495,b=-.532-row*.4
   t.shell(col===3?[0xfa5539,gold,sea,sea][row]:porcelain,a,b,.622,.422,.312,.112,.066,2)
   t.rect(col===3?ivory:grey,a,b,.684,.135,.046,.014)
  }
  t.rect(0x020809,0,-2.227,0,1.91,.148,.07)
  t.shell(teak,0,-2.866,0,1.731,1.39,.072,.108)
  t.rect(navy,0,-3.26,.044,1.722,.201,.026)
  t.rect(gold,.48,-2.74,.046,.423,.347,.024)
  for(let i=-1;i<=1;i++)t.rect(darkGold,.48+i*.096,-2.74,.066,.025,.34,.016)
  t.rect(darkGold,.48,-2.74,.066,.42,.021,.016)

  // A prepaid meter with a sample display, status lights and conduit ends.
  base(-.28,-.68,2.994,2.69,.24)
  const m=face(-.28,2.484,-.712)
  m.shell(grey,0,0,-.333,2.806,4.466,.368,.28)
  m.shell(porcelain,0,0,.038,2.687,4.304,.62,.25)
  m.shell(ivory,0,.45,.408,2.49,3.155,.215,.174)
  m.shell(navy,0,1.064,.555,2.14,1.135,.129,.135)
  m.rect(0xadccaf,0,1.073,.625,1.883,.793,.027)
  // Seven-segment LCD.
  for(const [i,digit] of ['abcdef','bc','abdeg','abcdfg','acdfg'].entries()){
   for(const [j,[a,b,l,h]] of [[0,.264,.205,.044],[.103,.126,.04,.223],[.103,-.126,.04,.223],
     [0,-.264,.205,.044],[-.103,-.126,.04,.223],[-.103,.126,.04,.223],[0,0,.204,.044]].entries()){
    if(digit.includes('abcdefg'[j]))m.rect(ink,-.692+i*.326+(i===4?.08:0)+a,1.08+b,.645,l,h,.018)
   }
  }
  m.disc(ink,.48,.824,.657,.033,.025,8)
  for(let i=0;i<3;i++){
   m.disc(grey,-.793+.318*i,.107,.53,.123,.045)
   m.disc([orange,gold,teak][i],-.793+.318*i,.107,.576,.087,.053)
  }
  m.disc(metal,.631,-.155,.548,.43,.124,24)
  m.disc(ink,.631,-.155,.628,.344,.079,24)
  for(const s of [-1,1])m.disc(glass,.631+s*.123,-.155,.684,.091,.061)
  m.line(orange,.546,.064,[-.48,-.197],[-.675,-.557],[-.295,-.557],[-.533,-.938])
  for(let i=0;i<11;i++)m.rect(navy,.238+i*.077,-.86,.526,.017+i%3*.014,.195,.021)
  m.shell(chrome,0,-1.611,.431,2.419,.898,.256,.127)
  for(const s of [-1,1]){
   m.disc(metal,s*.85,-1.607,.577,.11,.052)
   m.rect(grey,s*.85,-1.607,.612,.108,.023,.023)
   for(let i=0;i<2;i++) {
    const x=-.28+s*(.32+.576*i)
    trace(i===0?teak:orange,.082,[[x,.54,-.38],[x,.28,.297],[x,.13,.759],[x,.13,1.533]],10)
    drum(grey,x,.137,1.52,.112,.085)
   }
  }
  for(let i=0;i<12;i++)m.rect(metal,0,-1.829+i*.329,-.522,1.966,.101,.033)
  // Three destinations, each fed by the same metered record.
  const tracks=[{z:1.93,h:.344,c:orange},{z:.037,h:.856,c:teak},{z:-1.934,h:1.513,c:0x436877}]
  for(const [i,{z,h,c}] of tracks.entries()) {
   const a=1.785+.165*i
   trace(c,.061,[[-2.349,.09,1.06+.35*i],[-1.756,.09,1.06+.35*i],[-1.531,.09,1.91+.259*i],
    [1.12,.09,1.91+.259*i],[a,.09,1.46+.259*i],[a,.09,z],[2.748,.09,z]])
   drum(ink,a,.075,z,.128,.08)
   drum(c,a,.127,z,.081,.06)
   base(3.953,z,2.951,1.681,h)
   box(c,3.953,h-.137,z+.841,1.67,.069,.029)
   if(i===0){
    // Pressurised vessel on saddles.
    const y=h+.819
    for(const s of [-1,1])box(teak,3.953+s*.63,h+.239,z,.176,.487,.748)
    drum(ivory,3.953,y,z,.532,1.911,true,24)
    for(const s of [-1,1]){
     ball(ivory,3.953+s*.945,y,z,.267,.531,.531,14)
     drum(orange,3.953+s*.637,y,z,.541,.09,true,24)
    }
    drum(grey,3.953,y+.57,z,.128,.157)
    drum(teak,3.953,y+.659,z,.19,.055)
   }else if(i===1){
    // Cog and a confirmation tick.
    const g=face(3.943,h+.802,z+.013)
    g.disc(teak,0,0,0,.688,.366,32)
    for(let j=0;j<12;j++){
     const a=j*pi/6
     tilt(teak,...g.p(.706*Math.cos(a),.706*Math.sin(a)),.247,.227,.31,0,0,a)
    }
    g.disc(navy,0,0,.185,.478,.092,24)
    g.line(mint,.258,.073,[-.263,.039],[-.064,-.165],[.258,.217])
    g.rect(grey,0,-.714,-.219,1.284,.193,.469)
   }else{
    // Columns, steps and pediment.
    box(grey,3.953,h+.118,z,2.487,.232,1.321)
    box(porcelain,3.953,h+.261,z,2.33,.139,1.202)
    box(0x7a98a2,3.953,h+.87,z-.317,2.062,1.091,.354)
    for(const offset of [-.878,-.294,.294,.878]){
     drum(ivory,3.953+offset,h+.852,z+.247,.132,1.051)
     for(const y of [.385,1.295])box(chrome,3.953+offset,h+y,z+.247,.34,.114,.414)
    }
    box(chrome,3.953,h+1.418,z,2.387,.208,1.231)
    for(let j=0;j<7;j++)box(porcelain,3.953,h+1.553+j*.066,z,2.491-j*.345,.07,1.313)
    for(const s of [-1,1])tilt(navy,3.953+s*.634,h+1.79,z,1.416,.105,1.401,0,0,-s*.374)
    pipe(darkGold,[3.953,h+1.677,z+.63],[3.953,h+1.677,z+.707],.158,16)
   }
  }
  return {views:[[.29,.473,.955,0,1.803,.19],[-.144,.715,1.362,-3.8,2.647,.362],
    [.327,.217,1.797,-.28,2.46,-.645],[.668,.486,1.714,3.667,1.504,.167]],
    pins:[t.p(-.734,1.108,.789),m.p(.819,1.452,.675),[4.598,1.861,.219]]}
 }

 // IQ. A three-display dispatch desk on a raised work surface.
 deck(12.39,6.313)
 floor.shell(0x7f989f,0,-.01,.066,11.66,5.542,.081,.39)
 floor.shell(navy,0,0,.164,11.57,5.456,.142,.326)
 floor.shell(0x25434e,0,0,.239,11.42,5.296,.047,.263)
 const pins=[]
 // Each monitor has a foot, a cable guide, a recessed screen and rear vents.
 function monitor(cx,cz,y,w,h,angle,accent) {
  const f=face(cx,y,cz,0,angle)
  const baseZ=cz-.232
  box(metal,cx,.328,baseZ,w*.64,.105,1.049)
  box(ink,cx,.412,baseZ,w*.59,.086,.912)
  box(orange,cx,.382,baseZ+.504,w*.302,.029,.069)
  for(const s of [-1,1]){
   f.rect(grey,s*.181,-(y-.41)/2,-.38,.164,y-.41,.251)
   f.rect(chrome,s*.181,-(y-.41)/2,-.249,.092,y-.41,.023)
   trace(ink,.045,[f.p(s*.511,-h*.38,-.22),f.p(s*.326,-h*.53,-.56),f.p(s*.14,.459-y,-.61),f.p(s*.406,.316-y,-.956)])
  }
  f.shell(ink,0,0,0,w,h,.381,.148)
  f.shell(grey,0,0,-.159,w-.178,h-.148,.145,.122)
  f.shell(carbon,0,0,-.22,w-.447,h-.574,.178,.13)
  for(let j=-7;j<=7;j++)f.rect(ink,j*.139,h*.199,-.323,.047,.431,.03)
  f.rect(grey,0,-.16,-.39,.86,.81,.166)
  f.shell(chrome,0,0,.197,w-.024,h-.024,.075,.154)
  f.shell(ink,0,0,.241,w-.105,h-.099,.043,.114)
  f.rect(navy,0,.028,.267,w-.224,h-.292,.037)
  f.rect(accent,-w*.266,h/2-.272,.302,w*.339,.066,.026)
  for(let i=0;i<3;i++)f.disc(i===2?accent:grey,w/2-.244-i*.163,h/2-.272,.303,.041,.025,8)
  f.rect(accent,0,-h/2+.121,.284,.31,.035,.022)
  return f
 }
 function grid(f,x,y,w,h,n=11,m=6) {
  for(let i=0;i<=n;i++)f.rect(glass,x+w*(i/n-.5),y,.296,.017,h,.014)
  for(let i=0;i<=m;i++)f.rect(glass,x,y+h*(i/m-.5),.296,w,.017,.014)
 }
 function graph(f,c,x,y,w,h,data,depth=.39,r=.033) {
  const pts=data.map((v,i)=>[x+w*i/(data.length-1),y+h*v])
  f.line(c,depth,r,...pts)
  for(let i=1;i<pts.length-1;i++)f.disc(c,...pts[i],depth,r*1.22,r*2,7)
 }
 const left=monitor(-4.005,-.895,2.921,3.3,3.078,.42,orange)
 grid(left,0,.329,2.697,1.248,9,4)
 graph(left,gold,-1.353,-.28,2.695,1.188,[.25,.46,.415,.66,.5,.86,.77,.92,.784,.85,.82,.634,.506])
 graph(left,sea,-1.353,-.28,2.695,1.188,[.11,.184,.103,.237,.376,.422,.48,.59,.31,.46,.35,.25,.207],.47)
 for(let i=0;i<9;i++){
  const height=.148+.53*[.28,.32,.62,.18,.54,.73,.99,.46,.28][i]
  left.rect(i>5?orange:sea,-1.196+.299*i,-1.183+height/2,.35,.175,height,.124)
 }
 pins.push(left.p(-.454,.887,.542))
 const middle=monitor(0,-1.563,3.54,4.784,3.803,0,mint)
 grid(middle,0,-.443,4.03,2.062,14,6)
 const irradiance=[.018,.038,.15,.28,.59,.75,.93,1,.954,.87,.76,.44,.247,.08,.011]
 for(let i=0;i<irradiance.length;i++){
  const h=1.889*irradiance[i]
  middle.rect(teak,-1.998+i*.2854,-1.456+h/2,.321,.243,h,.044)
 }
 graph(middle,mint,-2,-1.434,4,1.934,irradiance,.406,.044)
 graph(middle,orange,-2,-1.434,4,1.856,[.375,.32,.285,.28,.292,.459,.34,.4,.38,.49,.61,.514,.573,.669,.901,.74,.58,.43,.27],.507,.042)
 middle.disc(gold,-1.624,1.069,.359,.218,.095,20)
 for(let i=0;i<10;i++){
  const p=i*2*pi/10
  middle.line(gold,.359,.03,...[.284,.379].map(r=>[-1.624+r*Math.cos(p),1.069+r*Math.sin(p)]))
 }
 middle.shell(grey,1.376,1.036,.341,1.156,.58,.078,.084,2)
 middle.rect(navy,1.376,1.036,.39,1.053,.457,.042)
 middle.rect(grey,2.018,1.036,.342,.097,.198,.097)
 for(let i=0;i<4;i++)middle.rect(i===3?glass:mint,.989+.258*i,1.036,.42,.183,.336,.057)
 pins.push(middle.p(.246,.508,.448))
 const right=monitor(4.005,-.895,2.921,3.3,3.078,-.42,orange)
 const tri=[[-.766,-.244],[0,1.019],[.766,-.244],[-.766,-.244]]
 right.line(orange,.373,.074,...tri)
 for(const pair of tri.slice(0,-1))right.disc(orange,...pair,.373,.076,.125,8)
 right.rect(gold,0,.419,.351,.126,.43,.094)
 right.disc(gold,0,.014,.359,.079,.089,12)
 for(let i=0;i<3;i++){
  right.disc(i===1?orange:sea,-1.14,-.635-i*.269,.329,.058,.07,10)
  right.rect(glass,.143,-.635-i*.269,.318,2.166,.076,.025)
  const t=[1.132,1.877,.725][i]
  right.rect(i===1?orange:mint,t/2-.94,-.635-i*.269,.348,t,.076,.032)
 }
 pins.push(right.p(.041,.877,.491))
 // Two small delivery vehicles waiting by a barrier on a depot apron.
 floor.shell(0x122934,-4.116,-1.301,.301,2.71,1.951,.097,.179)
 for(let i=0;i<2;i++){
  const x=-4.339,z=1.026+i*.688
  box(grey,x,.574,z,1.842,.152,.477)
  for(const s of [-1,1])for(const j of [-.697,-.329,.57]){
   pipe(ink,[x+j,.491,z+s*.178],[x+j,.491,z+s*.292],.149,10)
   pipe(metal,[x+j,.491,z+s*.291],[x+j,.491,z+s*.304],.071,8)
  }
  drum(porcelain,x-.307,.902,z,.242,1.015,true,16)
  for(const s of [-1,1]){
   ball(porcelain,x-.307+.50*s,.902,z,.136,.242,.242,10)
   drum(orange,x-.307+.352*s,.902,z,.249,.041,true,16)
  }
  box(teak,x+.639,.852,z,.497,.555,.514)
  box(glass,x+.702,.99,z,.399,.167,.523)
  box(orange,x+.913,.693,z,.044,.074,.458)
 }
 box(chrome,-3.099,.654,1.971,.199,.628,.186)
 box(orange,-3.099,.99,1.341,.115,.121,1.56)
 for(let i=0;i<3;i++)box(porcelain,-3.099,.99,.782+i*.483,.126,.133,.211)
 // Tactile operator keyboard, trackball and palm rest.
 floor.shell(ink,0,-1.432,.339,4.784,1.679,.161,.127)
 box(grey,0,.424,1.437,4.63,.049,1.553)
 for(let row=0;row<5;row++)for(let key=0;key<15;key++){
  if(row===4&&key>3&&key<10)continue
  const wide=row===4&&key===3
  const c=(row===0&&key===0||row===2&&key===14)?orange:row===0?grey:row===4||key===14||key===0?carbon:porcelain
  box(c,(key-7)*.304+(wide ? .912 : 0),.491,.865+row*.289,wide?2.071:.25,.094,.234)
 }
 floor.shell(carbon,3.10,-1.564,.297,1.123,1.453,.091,.235)
 ball(chrome,3.094,.483,1.611,.348,.223,.545,14)
 box(grey,3.094,.664,1.462,.032,.047,.454)
 drum(teak,3.094,.679,1.373,.064,.054)
 // Local gateway and alert beacon.
 floor.shell(ink,4.578,-1.279,.489,1.31,1.853,.459,.131)
 floor.shell(grey,4.578,-1.279,.728,1.204,1.741,.085,.107)
 for(let i=0;i<6;i++)box(ink,4.578,.788,1.287+i*.125,.93,.02,.056)
 for(let i=0;i<4;i++)box(i<3?sea:orange,4.223+.239*i,.543,2.214,.094,.053,.051)
 drum(carbon,4.578,.832,.915,.389,.134,24)
 drum(orange,4.578,1.128,.915,.296,.477,24)
 ball(orange,4.578,1.353,.915,.296,.141,.296,16)
 drum(gold,4.578,1.267,.915,.301,.046,24)
 return {pins,views:[[.312,.406,.929,0,1.902,.149],[.123,.38,1.493,-4.064,2.311,.12],
  [-.161,.174,2.03,0,3.525,-1.326],[-.206,.35,1.715,4.109,2.269,.074]]}
}

