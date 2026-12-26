const roofs=['#c1e0de','#47918e','#305a6a']
function Unit({x,y,w,d,h,palette=roofs}:{x:number,y:number,w:number,d:number,h:number,palette?:string[]}){
 return <g transform={'translate('+x+' '+y+')'}>
   <path fill={palette[1]} d={`M0 0l${-w} ${-w/2}v${-h}l${w} ${w/2}Z`}/>
   <path fill={palette[2]} d={`M0 0l${d} ${-d/2}v${-h}l${-d} ${d/2}Z`}/>
   <path fill={palette[0]} d={`M0 ${-h}l${d} ${-d/2}l${-w} ${-w/2}l${-d} ${d/2}Z`}/>
  </g>
}
const pad=['#164458','#082336','#0e2e40']
function Palms({x,y,s}:{x:number,y:number,s:number}){
 return <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx="9" ry="3" fill="#091f30"/><path d="M0 0q-3-14 2-33" fill="none" stroke="#7c9f92" strokeWidth="3"/>
  <path transform="translate(2 -33)" d="M0 0Q-17-11-22 7Q-17 1-3 0Q-14 7-10 16Q-8 8 1 1Q8 7 8 15Q14 9 4 1Q15 0 21 6Q14-10 2-2Q8-10 13-13Q4-15 0-5Q-5-17-16-14Q-7-11 0 0" fill="#339486"/>
 </g>
}
function Flow({path,active,reverse=false}:{path:string,active:boolean,reverse?:boolean}){
 return <g fill="none" strokeLinejoin="round" strokeLinecap="round">
  <path d={path} stroke="#062533" strokeWidth="9"/>
  <path d={path} stroke={active?'#f57a42':'#628392'} strokeWidth="3"/>
  {active&&<path d={path} stroke="#ffe7b7" strokeWidth="3.5" strokeDasharray="10 24" className={'fp-flow'+(reverse?' fp-reverse':'')}/>}
 </g>
}
export default function GridScene({mode}:{mode:number}){
 const sun=mode===0,night=mode===1,gas=mode===2
 return <svg viewBox="0 0 660 427" role="img" aria-label={['Daytime solar supplies businesses and charges the battery.','Stored solar energy supplies businesses after sunset.','LPG generators supply backup electricity during prolonged cloud cover.'][mode]}>
  <defs>
   <pattern id="fp-bg" patternUnits="userSpaceOnUse" width="72" height="36"><path fill="none" d="M0 0L72 36M72 0L0 36" stroke="#458395" opacity=".32" strokeWidth=".8"/></pattern>
   <radialGradient id="fp-spot"><stop stopColor="#348b92" stopOpacity=".32"/><stop offset="1" stopColor="#0b2e40" stopOpacity="0"/></radialGradient>
   <linearGradient id="fp-gas" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".5" stopColor="#ccddda"/><stop offset="1" stopColor="#619294"/></linearGradient>
   <linearGradient id="fp-solar" x2="0" y2="1"><stop stopColor="#367fb2"/><stop offset="1" stopColor="#1a405c"/></linearGradient>
  </defs>
  <path d="M0 0H660V427H0Z" fill="url(#fp-spot)"/>
  <path d="M0 0H660V427H0Z" fill="url(#fp-bg)" opacity=".6"/>
  <g opacity={sun?1:.62}>
   <Unit x={145} y={196} w={111} d={135} h={6} palette={pad}/>
   {[0,1,2,3].map(i=><g key={i} transform={`translate(${49+i*26} ${132+i*13})`}>
    <path d="M0 0v-8L123-70v9" fill="none" stroke="#96bfbd" strokeWidth="2"/>
    <g transform="matrix(1 -.5 -.19 1 5 -30)"><rect width="119" height="23" fill="url(#fp-solar)" stroke="#b4e8ef" strokeWidth="1.4"/>
    <path d="M0 11.5H119" stroke="#a0d7e9" strokeWidth=".65"/>
    {Array.from({length:13},(_,n)=><path key={n} d={'M'+8.5*(n+1)+' 0v23'} stroke="#a0d7e9" strokeWidth=".65"/>)}
    </g>
   </g>)}
  </g>
  <g opacity={gas?1:.78}>
   <Unit x={487} y={197} w={108} d={116} h={6} palette={pad}/>
   <g transform="translate(399 121) skewY(-26.56)">
    <path d="M16 0v-18M82 0v-18" stroke="#769898" strokeWidth="7"/>
    <rect width="99" height="31" y="-37" rx="15.5" fill="url(#fp-gas)"/>
    <ellipse cx="14" cy="-21" rx="13" ry="15" fill="#c7e1df"/>
    <path d="M20 -36Q26 -24 21 -7M77 -36Q83 -24 78 -7" fill="none" stroke="#819e9f" strokeWidth="2"/>
    <rect x="43" y="-42" width="8" height="6" fill="#ff854b"/>
   </g>
   {[0,1].map(i=><g key={i} transform={'translate('+27*i+' '+14*i+')'}>
    <Unit x={466} y={167} w={21} d={89} h={28} palette={['#ffb572','#c66339','#bc542e']}/>
    <g transform="translate(472 141) skewY(-26.56)">
     <path d="M0 0h19v19H0ZM67 0h12v19H67Z" fill="#173646"/>
     {Array.from({length:5},(_,j)=><path key={j} d={'M0 '+(3+j*3)+'h19m48 0h12'} stroke="#6d9394"/>)}
     <path d="M25 0h36v19H25Z" fill="#e57642" stroke="#92452a"/>
    </g>
   </g>)}
  </g>
  <g opacity={gas ? .6 : 1}>
   <Unit x={171} y={360} w={111} d={115} h={6} palette={pad}/>
   {[0,1].map(i=><g key={i} transform={`translate(${i*50} ${i*25})`}>
    <Unit x={126} y={320} w={37} d={91} h={46}/>
    <g transform="translate(130 276) skewY(-26.56)">
     {Array.from({length:24},(_,j)=><path key={j} d={'M'+j*3.6+' 1v39'} stroke="#7ca4ac" strokeWidth="1.5"/>)}
     <rect y="6" width="17" height="27" fill="#20424d"/>
     <path d="M3 10h11m-11 4h11m-11 4h11m-11 4h11m-11 4h11" stroke="#8fbcbc"/>
    </g>
    <g transform="translate(96 266) skewY(26.56)"><rect width="23" height="30" fill="#28515b"/><path d="M7 4h10v2H7ZM4 7h16v19H4Z" fill={night||sun?'#77e0bb':'#9db0ae'}/></g>
   </g>)}
  </g>
  <Unit x={489} y={363} w={115} d={143} h={6} palette={pad}/>
  <Unit x={495} y={333} w={89} d={115} h={65} palette={['#aacad2','#649fac','#326278']}/>
  <Unit x={495} y={272} w={96} d={122} h={8} palette={['#9fc2c3','#dae7dc','#7eafb0']}/>
  <Unit x={497} y={245} w={29} d={35} h={12}/>
  <Unit x={550} y={218} w={29} d={35} h={12}/>
  <g transform="translate(414 241) skewY(26.56)">
   <rect width="50" height="48" fill="#25475b"/>
   {Array.from({length:10},(_,j)=><path key={j} d={'M0 '+(2+j*4.8)+'h50'} stroke="#528192" strokeWidth="2"/>)}
   <path d="M60 8h12v40H60Z" fill="#194050"/>
  </g>
  <g transform="translate(502 280) skewY(-26.56)">
   {Array.from({length:7},(_,i)=><rect key={i} x={i*15} width="10" height="25" fill={night?'#ffd38b':'#8ccee0'}/>)}
  </g>
  <Flow path="M207 165L329 226" active={sun}/>
  <Flow path="M258 262L330 226" active={!gas} reverse={sun}/>
  <Flow path="M434 174L330 226" active={gas}/>
  <Flow path="M330 226L406 264" active/>
  <circle cx="330" cy="226" r="18" fill="#ff824a" stroke="#092739" strokeWidth="4"/>
  <path d="M333 214l-11 14h7l-2 10 11-15h-7Z" fill="#092739"/>
  <Palms x={61} y={177} s={.84}/><Palms x={83} y={191} s={.7}/><Palms x={587} y={130} s={1}/><Palms x={606} y={130} s={.7}/><Palms x={597} y={324} s={1.18}/><Palms x={608} y={339} s={.8}/><Palms x={76} y={331} s={.85}/>
  <g fontSize="23" textAnchor="middle" fontWeight="650" fill="white">
   <text x="146" y="21" fill={sun?'#ffab7a':'white'}>Solar</text><text x="482" y="21" fill={gas?'#ffab7a':'white'}>LPG backup</text>
   <text x="165" y="398" fill={night?'#ffab7a':'white'}>Battery</text><text x="508" y="398">Businesses</text>
  </g>
 </svg>
}
