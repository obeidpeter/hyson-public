"use client";
import {useEffect,useRef,useState} from "react";
import {Box,RotateCcw,RotateCw,Plus,Minus,Play,Pause,Focus,Factory,Ship,Warehouse,Truck,Flame,House,Eye,EyeOff} from "lucide-react";
import "./vessel.css";

// The coordinates below locate the three points on each pre-rendered poster.
// The engine projects the same points from the 3D world once the model loads.
const journey=[
 {
  id:"production",file:"production",label:"Production",icon:Factory,cta:["Explore partnerships","/partners"],
  pins:[[37.56,19.91],[45.43,65.4],[68.79,54.31]],
  views:[
   ["Overview","Where LPG comes from","At a gas processing plant, operators recover liquids from natural gas and separate them into products including propane and butane. Oil refineries also produce these gases."],
   ["Columns","Separating the liquids","The tall columns separate components with different boiling points. Buyers need the supplier’s product specification to understand which fuel a quote covers."],
   ["Pipe rack","From one unit to the next","Parallel pipes carry different streams through the plant. Some finished product goes straight to road tankers, so a delivery can skip the sea journey altogether."],
   ["Cooling","Removing heat","Fans draw air across tubes to cool process streams. This helps the plant manage temperature as it separates and prepares products for storage or transport."]
  ]
 },
 {
  id:"sea",file:"coastal",label:"Sea freight",icon:Ship,cta:["Explore Nigeria’s ports","/markets"],
  pins:[[21.91,30.87],[59.62,54.77],[44.02,46.84]],
  views:[
   ["Full vessel","A coastal LPG carrier","A ship can move a large parcel of LPG to a receiving terminal. In Nigeria, NLNG describes this route for domestic butane. This model shows a pressurised carrier."],
   ["Bridge","The view from the stern","The bridge sits high above the accommodation decks. From here the crew navigate, monitor traffic and communicate with port teams."],
   ["Tanks","Below the pipework","The curved surfaces belong to two pressure vessels. Keeping the cargo liquid lets the ship carry far more LPG than it could as a gas in the same space."],
   ["Manifold","Where ship meets shore","The pipes at the centre of the deck connect the ship’s cargo system with a terminal. This is where the seaborne cargo can enter shore storage."]
  ]
 },
 {
  id:"terminal",file:"terminal",label:"Terminal",icon:Warehouse,cta:["Discuss a terminal partnership","/contact/partnership"],
  pins:[[46.65,51.18],[60.36,27.34],[32.63,51.31]],
  views:[
   ["Overview","A pause on the coast","A ship arrives with one large cargo. Road tankers leave at different times with smaller loads. A receiving terminal bridges the gap by holding the LPG between those movements."],
   ["Berth","Unloading at the jetty","A berth gives the vessel a place alongside the jetty. The articulated arms shown here connect the ship to the shore system. Storage is a separate service."],
   ["Storage","Keeping a reserve","Large spherical tanks are one way to hold LPG under pressure. The volume of a tank alone tells a buyer little about the space available on a particular day."],
   ["Pumps","Moving the parcel","Pumps move liquid through the terminal. For a buyer, the practical question is when the terminal can release the allocated volume for collection."]
  ]
 },
 {
  id:"road",file:"road",label:"Road freight",icon:Truck,cta:["Offer logistics services","/contact/logistics"],
  pins:[[76.85,54.08],[26.04,36.91],[20.67,54.72]],
  views:[
   ["Full tanker","The inland journey","A road tanker takes a smaller parcel from a producer or terminal to a filling plant. Before comparing prices, check whether the quote includes transport to your destination."],
   ["Cab","Planning the run","The tractor pulls the tank trailer. A haulier needs to know the collection point, destination and requested delivery window to assess a proposed journey."],
   ["Tank","A pressure vessel on wheels","The cylindrical tank and domed ends contain the liquid cargo. Buyers often specify a quantity in metric tonnes. That measures the mass of the product, while the tank’s volume measures space."],
   ["Axles","What a truckload means","Several axles share the weight of the trailer and cargo. The quantity a particular truck can carry depends on its design, permitted loads and route. Ask for the exact tonnage behind a quoted truckload."]
  ]
 },
 {
  id:"filling",file:"filling",label:"Filling plant",icon:Flame,cta:["Discuss bulk LPG supply","/contact/supply"],
  pins:[[34.41,38.24],[62.58,54.02],[38.83,59.72]],
  views:[
   ["Overview","From tonnes to kilograms","A filling plant receives bulk deliveries and sells the LPG in smaller quantities. Operators balance the volume they expect to sell with the time it takes to arrange another delivery."],
   ["Bulk tank","Planning the next delivery","The horizontal tank holds product between deliveries. A buyer can use recent sales, existing stock and the supplier’s lead time to plan the next enquiry."],
   ["Scales","Selling by weight","The scale measures the total weight of the cylinder and its contents. Subtracting the empty cylinder’s weight gives the mass of LPG inside."],
   ["Cylinders","Connecting with retailers","Separate cylinders allow customers to buy a fraction of a bulk delivery. Refills of different sizes can all draw on the same stock at the plant."]
  ]
 },
 {
  id:"home",file:"home",label:"End users",icon:House,cta:["Read about energy access","/sustainability"],
  pins:[[33.85,51.63],[36.1,33.18],[62.75,58.97]],
  views:[
   ["Overview","A meal on the table","For a household or restaurant, this journey ends at a cooker. The value of the supply chain depends on whether the next refill is within reach when the fuel runs out."],
   ["Burner","Turning fuel into heat","At the burner, gas burns to give off heat. Households experience the fuel one meal at a time, while the wider trade measures shipments in tonnes."],
   ["Cooking","The cost of preparing meals","A restaurant can compare the amount it spends on refills with the number of meals prepared over the same period. The result helps it understand the fuel cost per meal."],
   ["Kitchen","Regular access matters","Shopping for food and buying fuel both draw on a household budget. The cost of a refill, the distance to a retailer and the timing of purchases all affect whether a family can keep using LPG."]
  ]
 }
] as const;

type Viewer={rotate:(dx:number,dy:number,dz:number)=>void,spin:(v:boolean)=>void,preset:(i:number)=>void,dispose:()=>void};
type ModelState="poster"|"loading"|"live"|"fallback";
const getStage=()=>{
 const key=new URLSearchParams(window.location.search).get("stage")?.toLowerCase();
 return journey.findIndex((item,i)=>item.id===key||String(i+1)===key)
};

export function Vessel(){
 const canvas=useRef<HTMLCanvasElement>(null),section=useRef<HTMLElement>(null);
 const viewer=useRef<Viewer|null>(null),drag=useRef<number[]|null>(null);
 const points=useRef<Array<HTMLButtonElement|null>>([]);
 const [step,setStep]=useState(1), [preset,setPreset]=useState(0);
 const [spin,setSpin]=useState(false),[showPins,setPins]=useState(true);
 const [engaged,setEngaged]=useState(false),[phase,setPhase]=useState<ModelState>("poster");
 const current=useRef(0);
 const stage=journey[step], live=phase==="live";
 const view=stage.views[preset];
 function engage(){
    if(phase==='poster'){setPhase("loading");setEngaged(true)}
 }
 function toggle(on:boolean){viewer.current?.spin(on);setSpin(on)}
 function choose(i:number){
   toggle(false);viewer.current?.preset(i);setPreset(i);current.current=i;
   if(i===0)setPins(true);
 }
 function switchStage(i:number,update=true){
   if(update){
     const url=new URL(window.location.href);url.searchParams.set("stage",journey[i].id);
     window.history.replaceState(window.history.state,"",url.toString())
   }
   if(i===step){choose(0);if(update)engage();return}
   toggle(false);setPreset(0);current.current=0;setPins(true);
   if(engaged||update){setPhase("loading");setEngaged(true)}
   setStep(i);drag.current=null;
 }
 useEffect(()=>{
   const selected=getStage();
   if(selected!==-1){
      setStep(selected);
      section.current?.scrollIntoView({block:"start",behavior:"instant"});
   }
 },[])
 useEffect(()=>{
    if(!engaged)return;
    let dead=false;
    let model:Viewer|null=null;
    const proj=(coords:[number,number,boolean][])=>{
      if(dead)return;
      const w=canvas.current?.clientWidth||1,h=canvas.current?.clientHeight||1;
      const accepted:number[][]=[];
      coords.forEach(([x,y,visible],i)=>{
        const el=points.current[i];
        if(!el)return;
        const ok=visible&&x>=5&&x<=95&&y>=7&&y<=93&&accepted.every(([a,b])=>Math.hypot((x-a)*w/100,(y-b)*h/100)>40);
        if(ok)accepted.push([x,y]);
        el.style.visibility=ok?'visible':'hidden';el.style.left=x+'%';el.style.top=y+'%';
      })
    }
    const fallback=()=>{if(!dead){setPhase("fallback");setSpin(false);viewer.current=null}}
    import("./engine/carrier.js").then(module=>{
       if(dead||!canvas.current)return;
       model=module.mount(canvas.current,fallback,step,proj) as Viewer;
       viewer.current=model;
       model.preset(current.current);
       setPhase("live")
    }).catch(fallback);
    return ()=>{dead=true;model?.dispose();viewer.current=null}
 },[engaged,step])
 function move(dx=0,dy=0,dz=1){toggle(false);viewer.current?.rotate(dx,dy,dz)}
 return <section className="hv-route" ref={section} id="journey" aria-label="Interactive LPG supply chain">
  <div className="wrap">
    <div className="hv-steps" role="group" aria-label="Select a stage in the LPG journey">
      {journey.map(({id,label,icon:Icon},i)=><button key={id} aria-pressed={i===step} onClick={()=>switchStage(i)}>
        <Icon size={24} strokeWidth={1.5} aria-hidden/>{label}
      </button>)}
    </div>
    <div className="hv-stage">
      <div className="hv-media">
        <div className="hv-canvas">
          {!live&&<img src={'/experience/'+stage.file+(preset||'')+'.webp'} width={1024} height={614} alt={view[1]+' — illustrated view'}/>}
          <canvas aria-label={view[1]+". Use arrow keys to rotate and plus or minus to zoom."} aria-hidden={!live} tabIndex={live?0:-1} style={{opacity:live?1:0,pointerEvents:live?'auto':'none'}} ref={canvas}
           onKeyDown={e=>{
             const actions:Record<string,number[]>={ArrowLeft:[-.16],ArrowRight:[.16],ArrowUp:[0,.08],ArrowDown:[0,-.08],"+":[0,0,1.12],"=":[0,0,1.12],"-":[0,0,.89]};
             if(actions[e.key]){e.preventDefault();move(...actions[e.key])}
           }}
           onPointerDown={e=>{if(e.isPrimary){e.currentTarget.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY];toggle(false)}}}
           onPointerMove={e=>{if(e.isPrimary&&drag.current){const [x,y]=drag.current;move((x-e.clientX)*.009,(e.clientY-y)*.006);drag.current=[e.clientX,e.clientY]}}}
           onLostPointerCapture={()=>drag.current=null} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/>
           <div hidden={!!preset||!showPins||spin} key={stage.id+(live?"interactive":"still")}>
            {stage.pins.map(([x,y],i)=><button key={i} ref={el=>{points.current[i]=el}} className="hv-pin" style={{left:x+'%',top:y+'%'}}
              onClick={()=>{choose(i+1);engage()}} aria-label={"View "+stage.views[i+1][0].toLowerCase()}>
              <Plus strokeWidth={2.3} size={16}/><span>{stage.views[i+1][0]}</span>
            </button>)}
           </div>
        </div>
        <div className="hv-actions">
          {live?<div className="hv-controls" role="group" aria-label="3D controls">
            <button onClick={()=>move(-.32)} title="Turn left" aria-label="Turn left"><RotateCcw/></button>
            <button onClick={()=>move(.32)} title="Turn right" aria-label="Turn right"><RotateCw/></button>
            <button onClick={()=>move(0,0,1.2)} title="Zoom in" aria-label="Zoom in"><Plus/></button>
            <button onClick={()=>move(0,0,1/1.2)} title="Zoom out" aria-label="Zoom out"><Minus/></button>
            <button onClick={()=>toggle(!spin)} aria-label={spin?"Pause rotation":"Start rotation"} title={spin?"Pause rotation":"Start rotation"}>{spin?<Pause/>:<Play/>}</button>
            <button onClick={()=>choose(0)} title="Reset view" aria-label="Reset view"><Focus/></button>
            {!preset&&!spin&&<button onClick={()=>setPins(!showPins)} title={showPins?"Hide points":"Show points"} aria-label={showPins?"Hide points":"Show points"}>{showPins?<EyeOff/>:<Eye/>}</button>}
          </div>:phase==="fallback"?null:<button className="hv-load" onClick={engage} disabled={phase==="loading"}><Box size={21}/>{phase==="loading"?"Loading model…":"Explore in 3D"}</button>}
          <p role="status">{phase==="fallback"?"3D is unavailable here. Select a detail to see its still image.":live?"Drag to rotate. Select a detail for a closer look.":"Select a point on the illustration to look closer."}</p>
        </div>
      </div>
      <div className="hv-guide">
        <div aria-live="polite" aria-atomic>
          <p className="hv-label">{stage.label} · {step+1} of 6</p>
          <h2>{view[1]}</h2>
          <p>{view[2]}</p>
        </div>
        <div className="hv-views" role="group" aria-label={stage.label+" views"}>
          {stage.views.map(([name],i)=><button key={name} aria-pressed={i===preset} onClick={()=>{choose(i);engage()}}>{name}</button>)}
        </div>
        <div className="hv-nav">
          {step===3&&<>
            <a href="/insights/comparing-bulk-lpg-quotes">Buyer’s guide to LPG quotes</a>
            <a href="/calculator">LPG cost calculator</a>
            <a href="/contact/supply">Discuss bulk LPG supply</a>
          </>}
          <a href={stage.cta[1]}>{stage.cta[0]}</a>
        </div>
      </div>
    </div>
    <div className="hv-other">
      <p>These scenes illustrate an example supply chain. Routes vary, and the models do not depict Hyson assets.</p>
      <p>Read about <a href="https://www.nlng.com/business/domestic-lpg-supply">NLNG’s domestic supply scheme</a> and the <a href="https://www.eia.gov/energyexplained/hydrocarbon-gas-liquids/transporting-and-storing-hydrocarbon-gas-liquids.php">EIA guide to gas liquids transport</a>.</p>
    </div>
  </div>
 </section>
}
