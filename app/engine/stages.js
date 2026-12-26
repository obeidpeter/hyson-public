// HYSON · educational scene models. Each set of camera positions is in the
// same local coordinate system as its geometry. [yaw, elevation, zoom, x,y,z].
export const shots=[
 [[.46,.37,.86,0,1.97,0],[-.54,.25,1.24,-1.94,2.77,-.46],[.45,.55,1.8,.3,.96,1.46],[.67,.45,1.97,2.67,1.32,-.46]],
 [[.524,.4,1,.63,.64,0],[-.72,.364,2.35,-3.56,1.31,0],[.22,.598,1.57,.54,.646,0],[.57,.64,2.72,.38,.969,0]],
 [[-.48,.44,.89,-.25,.76,0],[-.43,.314,1.589,-2.07,1.27,1.65],[.45,.35,1.388,1.94,1.724,-.69],[-.8,.36,2.2,-3.05,.86,-.48]],
 [[.64,.275,1.115,.809,1.522,0],[.94,.22,2.12,4.3,1.55,0],[-.28,.44,1.4,-1.53,1.79,0],[-.8,.23,2.08,-3.86,.72,0]],
 [[.41,.34,1.055,.28,.925,0],[-.42,.34,1.7,-2,1.29,-.72],[.52,.23,2.38,2,.96,.52],[-.5,.52,2.72,-.99,.43,1.54]],
 [[.38,.52,1.24,0,.89,0],[.29,.195,2.84,-1.75,1.128,.33],[-.46,.7,2.18,-1.69,1.5,.33],[.45,.99,2.25,1.86,.69,.16]]
];
export const pins=[
 [[-2.66,4.66,-.54],[0,.98,1.61],[3,1.78,-.75]],
 [[-3.8,1.91,.86],[2.45,.88,.69],[.24,1.18,.94]],
 [[-1.69,1.71,1.78],[2.1,2.49,-.72],[-3,1.06,-.4]],
 [[4.67,2.1,.78],[-2.613,2.295,.966],[-4.05,.47,.95]],
 [[-2.4,1.52,-.4],[2.22,1.08,.6],[-.53,.57,1.65]],
 [[-1.68,.856,.854],[-1.7,1.95,.12],[1.68,.83,.48]]
];

export function industry(stage,tools){
 const {box,drum,ball,pipe,quad}=tools;
 const C={white:0xf8f6ec,clay:0xe45a21,orange:0xff803a,teal:0x04766f,deep:0x062635,
   navy:0x0a3f50,red:0xc12f22,grey:0x869ea3,steel:0xb7c7c6,fog:0xd7e1de,
   dark:0x172934,graphite:0x30414b,amber:0xffb93c,black:0x08151e,glass:0x155168};
 const {white,clay,orange,teal,deep,navy,red,grey,steel,fog,dark,graphite,amber,black,glass}=C;
 function run(c,r,...nodes){for(let i=1;i<nodes.length;i++)pipe(c,nodes[i-1],nodes[i],r,10)}
 function axle(c,x,y,z,r,l,n=24){pipe(c,[x,y,z-l/2],[x,y,z+l/2],r,n)}
 function base(x=9,z=5){box(deep,0,-.16,0,x,.23,z);box(grey,0,-.025,0,x,.05,z);box(teal,0,-.26,0,x-.2,.09,z-.2)}
 function feet(x,z,l,d){box(0x56737d,x,.028,z,l,.056,d);box(fog,x,.067,z,l-.12,.085,d-.11)}
 function rail(x,y,z,l){
   for(let s=0;s<=Math.ceil(l/.55);s++)box(amber,x-l/2+s*l/Math.ceil(l/.55),y+.115,z,.019,.23,.02)
   for(let h of [.12,.231])box(amber,x,y+h,z,l,.016,.017)
 }
 function ladder(x,y,z,h){
   for(const s of [-1,1])box(orange,x+s*.112,y+h/2,z,.023,h,.029);
   for(let i=.056;i<h-.025;i+=.14)box(white,x,y+i,z,.245,.019,.019)
 }
 function vessel(x,y,z,r,l){
    drum(fog,x,y,z,r,l,true,32)
    for (const s of [-1,1]){
      ball(fog,x+s*l/2,y,z,r*.48,r,r,24);
      box(teal,x+s*l*.3,(y-r*.54)/2,z,.23,y-r*.54,r*1.5)
      drum(grey,x+s*l*.3,y,z,r+.009,.037,true,32)
      drum(clay,x+s*l*.42,y,z,r+.012,.081,true,32);
    }
    drum(grey,x,y+r,z,.19,.12);drum(teal,x,y+r+.089,z,.23,.05);
 }
 function panel(x,y,z,w,h){
   box(dark,x,y,z,w,h,.07);box(0x337d83,x,y,z+.037,w*.8,h*.37,.024);
   for(let i=0;i<3;i++)ball([orange,fog,red][i],x+w*(i-1)*.24,y-h*.335,z+.039,.023)
 }
 if(stage===3){
   // Tractor / pressure vessel semi-trailer. X axis follows travel.
   const tire=0x18222a;
   function wheel(x,s,front){
     const z=s*.79;
     axle(tire,x,.468,z,.465,.29,36);
     axle(black,x,.468,z+s*.148,.378,.032,32);
     axle(steel,x,.468,z+s*.172,.288,.033,32);
     axle(grey,x,.468,z+s*.189,.237,.014,28);
     axle(graphite,x,.468,z+s*.2,.176,.02);
     axle(front?white:steel,x,.468,z+s*.221,.123,.073);
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4;
       axle(deep,x+.209*Math.sin(a),.468+.209*Math.cos(a),z+s*.202,.031,.009,8);
       axle(grey,x+.079*Math.sin(a),.468+.079*Math.cos(a),z+s*.268,.014,.025,6)
     }
     axle(orange,x,.468,z+s*.264,.059,.018,12)
   }
   box(dark,.03,.779,0,10.96,.32,1.22);
   box(black,1.77,.978,0,1.03,.15,1.21);
   box(white,-1.55,1.014,0,7.8,.109,1.87);
   box(teal,-1.55,1.098,0,7.74,.06,1.86);
   // Seamless horizontal pressure vessel with domed ends and reflective bands.
   drum(0xe9eee8,-1.585,1.906,0,.916,6.63,true,56);
   for(const s of [-1,1]){
     ball(0xe9eee8,-1.585+s*3.315,1.906,0,.557,.916,.916,40)
     for(let i of [2.96,2.79])drum(i===2.96?teal:clay,-1.585+s*i,1.906,0,.921,.135,true,52)
   }
   for(const x of [-4.05,-2.01,-.32,1.08]){drum(steel,x,1.906,0,.923,.035,true,52);box(graphite,x,1.122,0,.159,.275,1.49)}
   for(const x of [-3.97,-1.2,1.03]){drum(grey,x,2.82,0,.215,.128);drum(white,x,2.886,0,.241,.04);box(clay,x,2.96,0,.181,.111,.217)}
   for(const s of [-1,1]){
     // Fuel tank, steps, side guards and rear protective arc.
     drum(steel,3,.656,s*.62,.256,.723,true,20);
     box(deep,-.084,.628,s*.875,1.548,.646,.15);
     for(let i of [.46,.708])box(grey,-.084,i,s*.975,1.426,.21,.082)
     box(black,-.084,.568,s*1.029,.195,.08,.04);
     box(red,-5.115,.711,s*.796,.23,.45,.07);
     for(let x=-5.21;x<2.07;x+=.385)box(Math.round(10*x)%2===0?amber:white,x,1.01,s*.945,.229,.056,.023)
     for(let x=-4.23;x<1.77;x+=.41)box(white,x,2.8,s*.471,.024,.426,.022)
     for(let h of [2.882,3.011])box(steel,-1.265,h,s*.471,6.036,.027,.027)
     box(teal,-1.56,1.769,s*.906,6.048,.155,.031)
     box(clay,-1.56,1.618,s*.873,6.048,.058,.028)
     for(const x of [-4.44,-3.423,-2.406,1.048,2.045,4.493])wheel(x,s,x===4.493)
   }
   box(dark,-5.484,.775,0,.166,.39,1.978);
   for(let s of [-1,1]){
      box(orange,-5.581,.688,.761*s,.03,.102,.289);
      box(red,-5.581,.841,.761*s,.031,.11,.299);
   }
   box(amber,-5.59,.751,0,.033,.146,.446);
   ladder(-5.511,.834,.287,2.124)
   // Tractor cab, windscreen, doors and visor
   box(orange,4.526,1.512,0,1.88,.997,1.922);
   box(clay,3.874,2.464,0,.574,1.234,1.92);
   box(orange,4.322,2.886,0,1.456,.445,1.908);
   box(orange,4.316,3.159,0,1.407,.128,1.799);
   box(orange,4.783,2.905,0,.958,.289,1.905);
   box(black,4.811,2.286,0,1.215,.899,1.895);
   box(orange,5.396,2.003,0,.162,.319,1.915);
   quad(0x113648,[5.493,1.879,-.913],[5.493,1.879,.913],[5.278,2.79,.913],[5.278,2.79,-.913]);
   quad(0x235064,[5.312,2.653,-.911],[5.312,2.653,.911],[5.279,2.789,.911],[5.279,2.789,-.911]);
   box(black,5.264,2.774,0,.241,.128,1.951);
   box(orange,5.217,2.856,0,.18,.101,1.941);
   box(white,5.366,2.784,0,.052,.076,.923);
   box(dark,5.496,1.323,0,.091,.842,1.472);
   for(let i=0;i<5;i++)box(graphite,5.538,1.112+i*.136,0,.041,.054,1.423-i*.034)
   box(white,5.532,1.741,0,.061,.046,1.471);
   box(orange,5.522,.745,0,.13,.391,1.97);
   box(deep,5.57,.708,0,.079,.337,1.191);
   box(grey,5.492,.511,0,.167,.124,1.996);
   box(amber,5.618,.608,0,.03,.112,.486)
   for(const s of [-1,1]){
     pipe(clay,[5.498,1.817,s*.93],[5.265,2.81,s*.93],.041);
     quad(0x204455,[4.274,1.929,s*.956],[5.36,2.068,s*.956],[5.201,2.665,s*.956],[4.274,2.665,s*.956]);
     box(black,4.162,2.088,s*.971,.033,1.471,.018)
     box(dark,4.329,1.771,s*.975,.191,.057,.044);
     box(clay,4.669,1.207,s*.965,1.557,.147,.044)
     box(graphite,4.491,1.006,s*.842,1.166,.094,.297);
     box(dark,5.24,.784,s*.771,.414,.494,.427)
     for(let j=0;j<2;j++)box(steel,5.238,.54+j*.211,s*.992,.405,.042,.053);
     box(grey,3.806,.786,s*.811,.36,.381,.309);
     box(white,5.596,.768,s*.789,.053,.128,.3);
     box(amber,5.599,.895,s*.789,.046,.059,.302);
     box(orange,5.394,1.282,s*.881,.169,.428,.199);
     box(black,5.166,2.405,s*1.148,.163,.442,.112);
     box(steel,5.091,2.432,s*1.148,.035,.287,.095);
     pipe(black,[5.073,2.676,s*.899],[5.157,2.565,s*1.148],.031)
     pipe(dark,[5.51,1.909,s*.213],[5.486,2.051,s*.744],.015)
     box(amber,4.093,3.254,s*.698,.166,.079,.209);
     for(let i=0;i<3;i++)box(black,3.934,2.021-i*.123,s*.971,.183,.061,.029)
   }
   // Painted side markings and marker lights. Lettering follows tank curvature.
   for (const s of [-1,1]){
     const col=0x124755;
     function decal(c,x,y,w,h){
        const p=(u,v)=>[-1.16+s*u,1.906+v,s*Math.sqrt(.926*.926-v*v)];
        const n=Math.ceil(h/.063)
        for(let i=0;i<n;i++){
          const y1=y+h*i/n,y2=y+h*(i+1)/n;
          quad(c,p(x,y1),p(x+w,y1),p(x+w,y2),p(x,y2))
        }
     }
     for(const [x,y,w,h] of [
       [-.689,.052,.086,.413],[-.681,.052,.341,.086],[-.211,.052,.083,.413],
       [-.206,.388,.286,.077],[-.206,.222,.286,.071],[.043,.231,.082,.217],
       [.257,.059,.082,.394],[.318,.387,.286,.078],[.299,.052,.312,.078],
       [.537,.078,.08,.158],[.461,.216,.153,.069]
     ])decal(col,x,y,w,h)
     const x=1.109,z=s*.925;
     quad(orange,[x,2.33,z],[x+.167,2.16,z],[x,1.99,z],[x-.167,2.16,z]);
     for(const x of [-3.916,-2.304,-1.133,.654,1.935]){
       box(black,x,1.025,s*.952,.149,.096,.021)
       box(amber,x,1.025,s*.967,.104,.049,.015)
     }
     // Axle wings, side steps, cab mirrors and trim.
     for(let x of [-4.442,-3.424,-2.406,1.048,2.046,4.497]){
       for(let i=0;i<8;i++){
         const p=(j,a)=>{let b=(j-4)*.237;return [x+.516*Math.sin(b),.468+.516*Math.cos(b),s*a]};
         quad(graphite,p(i,.62),p(i,.986),p(i+1,.986),p(i+1,.62))
       }
     }
     box(graphite,-4.971,.55,s*.831,.052,.799,.342)
     box(white,-5.002,.249,s*.829,.02,.096,.295);
     box(black,3.931,.58,s*.861,.058,.731,.32);
     box(dark,3.021,.616,s*.612,.055,.522,.538)
     box(white,4.66,1.358,s*.977,1.371,.037,.018);
     box(black,4.616,2.374,s*.963,.029,.774,.018);
     box(black,4.828,2.666,s*.961,1.136,.048,.028);
     box(amber,4.252,1.532,s*.976,.089,.048,.028)
     // Hydraulic lines between tractor and trailer
     run(dark,.039,[3.54,1.792,s*.62],[3.418,1.753,s*.621],[3.185,1.188,s*.58],[2.855,1.122,s*.533],[2.16,1.262,s*.632]);
     box(steel,2.428,1.046,s*.643,.51,.065,.356)
     box(black,3.515,1.37,s*.533,.169,.802,.227)
     drum(graphite,3.411,2.244,s*.578,.079,1.568, false,16);
     drum(grey,3.411,2.421,s*.578,.088,.73,false,16);
   }
   box(amber,5.633,.699,0,.041,.158,.522);
   box(steel,5.544,1.126,0,.074,.065,1.376);
   box(steel,5.54,1.688,0,.077,.043,1.415);
   box(black,5.512,2.001,0,.044,.143,.46)
   box(grey,5.514,1.887,0,.032,.043,1.823)
   return
 }
 if(stage===0){
   base(9,4.7)
   function column(x,z,h,r){
      feet(x,z,1.5,1.4);drum(deep,x,.33,z,r+.14,.42);drum(fog,x,h/2+.22,z,r,h-.2,false,28)
      ball(fog,x,h+.124,z,r,.2,r,24);
      for(let i=.6;i<h;i+=.45)drum(grey,x,i,z,r+.016,.033,false,28);
      for(let i of [h*.46,h*.77,h]){
        drum(teal,x,i,z,r+.193,.06,false,28);
        for(let j=0;j<14;j++){
          const p=t=>[x+(r+.181)*Math.cos(t*Math.PI/7),i+.209,z+(r+.181)*Math.sin(t*Math.PI/7)];
          const v=p(j);
          pipe(amber,v,p(j+1),.017);
          if(j%2===0)pipe(amber,v,[v[0],i,v[2]],.013)
        }
      }
      ladder(x,.071,z+r+.172,h+.215)
      run(orange,.063,[x,h+.12,z],[x,h+.51,z],[x+.79,h+.51,z],[x+.79,.39,z],[x+.79,.39,1.46])
   }
   column(-2.69,-.54,4.78,.459);column(-.79,-1,3.705,.399)
   for(let i=0;i<3;i++){
     const x=1.09+i*1.123;feet(x,-.74,.931,1.57);
     box(navy,x,.619,-.74,.873,1.041,1.435);box(steel,x,1.202,-.74,.937,.17,1.566);
     for(const s of [-1,1]){
      drum(black,x,1.302,-.73+s*.393,.326,.104,false,18);
      for(let j=0;j<3;j++){let a=j*2.094;pipe(grey,[x,1.371,-.73+s*.393],[x+.264*Math.cos(a),1.371,-.73+s*.393+.264*Math.sin(a)],.056)}
      drum(orange,x,1.391,-.73+s*.393,.065,.14);
     }
     for(let j=0;j<6;j++)box(grey,x,.295+j*.131,-.015,.756,.052,.052)
     run(teal,.084,[x,.844,-.7],[x,.844,.482],[x,.29,.482],[x,.29,1.33])
   }
   for(let j=0;j<6;j++){const x=-3.64+1.431*j;box(black,x,.337,1.39,.09,.68,.823);box(graphite,x,.699,1.39,.119,.111,1.24)}
   for(let i=0;i<4;i++){
     const z=1.029+.262*i;
     run([orange,fog,fog,teal][i],.099,[-4.026,.871,z],[3.947,.871,z],[3.947,.167,z])
     for(let x of [-3.236,-1,.628,3.613])drum(dark,x,.871,z,.119,.051,true)
   }
   return
 }
 if(stage===2){
   base(9,5.1)
   // Dock edge, unloading arm and sphere storage
   box(0x1a7083,0,-.14,3.025,9,.131,1.205);
   for(let x=-4;x<=4;x+=.64)box(dark,x,.012,2.589,.201,.32,.166)
   for(let x of [-3.1,-2.3,-1.5]){
     drum(teal,x,.473,1.828,.158,.947);
     run(orange,.071,[x,.173,-.62],[x,.173,1.828],[x,1.45,1.828],[x,2.029,2.514],[x,1.111,3.015]);
     for(let [y,z] of [[1.45,1.828],[2.029,2.514],[1.111,3.015]])drum(steel,x,y,z,.119,.183,true)
   }
   for(const [x,z] of [[.067,-.84],[2.749,-.84]]){
     feet(x,z,2.4,2.54)
     for(let i=0;i<8;i++){
       const px=j=>x+.91*Math.cos(j*Math.PI/4),pz=j=>z+.91*Math.sin(j*Math.PI/4);
       drum(teal,px(i),.76,pz(i),.064,1.478);
       pipe(grey,[px(i),.18,pz(i)],[px(i+1),1.125,pz(i+1)],.019)
     }
     ball(fog,x,1.807,z,1.139,1.139,1.139,38);
     drum(clay,x,1.807,z,1.146,.097,false,40);
     drum(teal,x,2.993,z,.346,.115);drum(orange,x,3.09,z,.18,.164);
     ladder(x,.113,z+1.182,2.87)
     run(steel,.056,[x,3.108,z],[x,3.253,z],[x,3.253,z+1.299],[x,.362,z+1.299],[x,.362,1.29])
   }
   for(let z of [-1.43,-.42,.59]){
     feet(-2.77,z,2.165,.855);
     drum(teal,-3.21,.514,z,.32,.866,true,22);box(black,-2.644,.471,z,.481,.254,.267);drum(orange,-2.134,.488,z,.288,.327,true)
     for(let i=0;i<6;i++)drum(grey,-3.509+i*.116,.514,z,.331,.044,true,24)
     run(steel,.071,[-2.123,.423,z],[-2.123,.939,z],[-1.309,.939,z],[-1.309,.511,z])
   }
   for(let i=0;i<3;i++)pipe(i===1?orange:grey,[-1.299,.51,1.118+i*.235],[3.939,.51,1.118+i*.235],.084)
   for(const x of [-1.284,.412,2.108,3.84])box(dark,x,.21,1.335,.088,.421,.814)
   return
 }
 if(stage===4){
   base(8.6,5.7);feet(-2.15,-.579,3.737,1.87);
   vessel(-2.184,1.203,-.579,.734,2.589)
   for(let i=0;i<3;i++)pipe(i===1?teal:steel,[-2.2,.391,-1.62],[1.92,.391,-1.62],.068)
   for(const x of [.457,3.647])for(const z of [-1.76,1.393]){
     box(teal,x,1.31,z,.105,2.622,.105);box(orange,x,.349,z,.171,.693,.171)
   }
   box(teal,2.05,2.642,-.19,3.859,.162,3.708);box(fog,2.05,2.742,-.19,3.856,.074,3.701)
   box(orange,2.05,2.703,1.665,3.864,.055,.036);
   for(let x=.367;x<3.972;x+=.31)box(steel,x,2.784,-.19,.027,.038,3.69)
   feet(2.051,.392,2.768,1.433);
   for(let x of [1.339,2.715]){
     box(teal,x,.871,-.139,.483,1.571,.26);panel(x,1.469,.059,.537,.419);
     box(graphite,x,.196,.521,.718,.158,.765);box(steel,x,.279,.521,.656,.042,.692)
   }
   function cylinder(x,y,z,c){
      drum(c,x,y+.458,z,.23,.606,false,16);
      for(let h of [.163,.747])ball(c,x,y+h,z,.231,.138,.231,12)
      drum(graphite,x,y+.066,z,.179,.117);drum(amber,x,y+.905,z,.055,.142)
      for(let s of [-1,1])box(c,x+.124*s,y+.909,z,.027,.179,.056);
      drum(c,x,y+1.009,z,.156,.045)
   }
   cylinder(1.336,.298,.48,orange);cylinder(2.714,.298,.48,navy)
   for(let i=0;i<6;i++)cylinder(-3.49+i*.559,0,1.661,i%2===0?teal:clay)
   for(let i=0;i<6;i++)cylinder(-3.49+i*.559,0,2.218,i%2===0?clay:teal)
   rail(-2.1,.288,2.55,3.537);
   return
 }
 if(stage===5){
   // Cutaway kitchen worktop with a gas hob, saucepot, serving bowls and produce.
   const oak=0xb88457, copper=0xe26930, leafy=0x448a41;
   box(deep,0,.074,0,7.88,.743,3.715)
   box(oak,0,.49,0,8,.129,3.807)
   for(let i=0;i<4;i++){
     const x=-2.933+i*1.961;
     box(teal,x,.073,1.886,1.91,.686,.073);box(steel,x,.23,1.953,.691,.044,.055);
   }
   box(black,-1.69,.589,0,3.736,.121,2.882)
   for (const x of [-2.91,-.48])for(const z of [-.858,.764]){
      drum(grey,x,.661,z,.337,.036,false,18);drum(black,x,.709,z,.243,.075,false,18)
      for(let i=0;i<4;i++){const a=i*Math.PI/2;pipe(graphite,[x+.176*Math.cos(a),.789,z+.176*Math.sin(a)],[x+.471*Math.cos(a),.789,z+.471*Math.sin(a)],.038)}
   }
   for(let i=0;i<5;i++){drum(steel,-2.54+.421*i,.696,1.269,.099,.099);box(black,-2.54+.421*i,.746,1.286,.037,.019,.086)}
   drum(steel,-1.693,.677,.188,.542,.123,false,32);drum(black,-1.693,.751,.188,.465,.08,false,32)
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12,x=-1.693+.44*Math.cos(a),z=.188+.44*Math.sin(a);
     ball(0x259eff,x,.912,z,.075,.18,.074,8);ball(0x9ed8fc,x,.849,z,.079,.069,.079,8)
   }
   for(const sign of [-1,1]){
     box(black,-1.7+sign*.691,.892,.188,.437,.347,.056)
     box(dark,-1.7,.892,.188+sign*.68,.062,.347,.369)
   }
   drum(copper,-1.7,1.428,.188,.85,.696,false,40);drum(black,-1.7,1.078,.188,.847,.051,false,40);
   for(const s of [-1,1]){
      const x=-1.7+s*.838;
      run(black,.058,[x,1.619,-.052],[x+s*.32,1.657,-.052],[x+s*.32,1.657,.428],[x,1.619,.428])
   }
   drum(fog,-1.7,1.79,.188,.867,.045,false,40);
   ball(steel,-1.7,1.806,.188,.847,.148,.847,34);drum(black,-1.7,2.017,.188,.178,.171)
   box(0xe5be87,1.99,.604,.511,2.718,.102,1.668);
   for(const [x,z,r] of [[1.482,.836,.245],[2.056,.934,.201],[1.867,.418,.184],[1.208,.319,.195]]){
      ball(red,x,.644+r,z,r,r,r,16);
      for(let i=0;i<4;i++)pipe(leafy,[x,.65+2*r,z],[x+.128*Math.cos(i*1.571),.625+1.926*r,z+.128*Math.sin(i*1.571)],.023)
   }
   for(let i=0;i<4;i++)ball(leafy,2.791,.732+i*.029,.229+i*.267,.329,.071,.139)
   for(let i=0;i<3;i++){
     let x=1.169+i*.935;
     drum(0xe6efed,x,.843,-.932,.399,.459,false,24);drum(teal,x,.941,-.932,.408,.064,false,24)
     drum([amber,red,leafy][i],x,1.069,-.932,.367,.018,false,24)
   }
 }
}
