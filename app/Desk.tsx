"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ShieldCheck, Download, Search, X, RefreshCw, FilePenLine, Trash2, CalendarDays, Inbox, ListChecks, LockKeyhole } from "lucide-react";
import { states } from "./states";
import { articles } from "./articles";
import "./desk.css";

const topics = {
  supply: ["Bulk LPG supply","Discuss LPG supply","Tell us the volume and location you have in mind. Hyson is preparing to return to the market. This request does not secure a quote, reserve stock or place an order."],
  supplier: ["Supplier registration","Introduce your business","Tell us what you can supply and where you operate. An introduction starts a conversation. It does not establish approved supplier status."],
  logistics: ["Logistics registration","Offer logistics services","Tell us about your transport, terminal or storage services. Please include your areas of coverage and typical capacity."],
  partnership: ["Strategic partnerships","Propose a partnership","Describe the opportunity, what you could contribute and the next step you would like to take."],
  careers: ["Careers","Register your interest","Introduce yourself and the type of role you would like to hear about. Please leave out personal documents, salary history and sensitive information."],
  general: ["General enquiries","Contact Hyson","Send a question for the team. If you are looking for gas or offering services, choose the appropriate enquiry type here."],
  media: ["Press and media","Send a media request","Include your publication, topic, deadline and preferred way to reach you."],
};
type Kind = keyof typeof topics;
const stageNames = ["New","Reviewing","Contacted","Awaiting reply","Qualified","Quoted","Won","Lost","Closed"];
const names = {
  name:"Full name", company:"Organisation", sector:"Area of interest", email:"Email address",
  phone:"Telephone", state:"State or FCT", city:"Town or city", tonnes:"Quantity (tonnes)",
  frequency:"Frequency", arrangement:"Supply arrangement", timeframe:"When needed", message:"Details"
};
const labels = Object.keys(names) as (keyof typeof names)[];
type ResponseRow = Record<keyof typeof names,string> & {kind:Kind;estimating?:boolean;emailCopy?:boolean};
type Lead = ResponseRow & {
  id:string;created:number;revised:number;stage:string;notes:string;followup:string;
  verified?:boolean;agreement?:string;sold?:string;reason?:string;nextAction?:string;loadDate?:string;
  seen?:number;events?:{stage:string;at:number;reason:string}[];replies?:{created:number;message:string}[];
  notifications?:{alert?:string;ack?:string};
};
const display = (time:number) => new Date(time).toLocaleString("en-GB",{timeZone:"Africa/Lagos",day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const readableError = (e:unknown) => e instanceof Error ? e.message : "Please check the connection and try again.";
async function ask(action:string,data?:unknown) {
  let res;
  try {
    res = await fetch("/api/desk", {method:"POST", headers:{"Content-Type":"application/json","X-Hyson":"desk"}, body:JSON.stringify({action,data})});
  } catch { throw new Error("Check your connection and try again. Your changes have not been confirmed."); }
  const json = await res.json().catch(()=>null) as (Desk & Receipt & {more:boolean;error?:string})|null;
  if (!res.ok || !json) throw new Error(json?.error || "Could not reach the desk. Please refresh and try again.");
  return json;
}
function RecordDetail({row}:{row:ResponseRow}) {
  return <dl className="hd-data">{row.estimating&&<div><dt>Tonnes per load</dt><dd>Still estimating</dd></div>}{labels.filter(k=>row[k]).map(k=>
    <div key={k}><dt>{k==="sector" && row.kind!=="careers"?"Business category":names[k]}</dt><dd>{row[k]}</dd></div>)}</dl>;
}
const frequencies=["Once","Weekly","Fortnightly","Monthly","Quarterly","As needed"];
const arrangements=["Delivery to site","Collection","Open to either"];
const receiptStorage="hyson.recent.key";
function newReceiptKey(){
  if(typeof crypto.randomUUID==="function")return crypto.randomUUID();
  // Some development origins only expose getRandomValues.
  const bytes=crypto.getRandomValues(new Uint8Array(16));
  bytes[6]=(bytes[6]&15)|64;
  bytes[8]=(bytes[8]&63)|128;
  return Array.from(bytes,(b,i)=>([4,6,8,10].includes(i)?"-":"")+b.toString(16).padStart(2,"0")).join("");
}
type Receipt={recorded:number;details:ResponseRow;reference:string;ack:string};
function firstKind(s:string):Kind {return Object.hasOwn(topics,s)?s as Kind:"general";}
function fromQuery(search:string) {
  const data=new URLSearchParams(search);
  const read=(k:string)=>(data.get(k)||"").trim().slice(0,100);
  const city=read("city").replace(/[^\p{Letter}\p{Number}\p{Mark} .,'’-]/gu,"");
  const name=read("state").toLowerCase().replace(/[.-]/g,"").replace(/ state$/,"");
  const state=/^(fct|abuja|abuja fct|fct abuja|federal capital territory abuja)$/.test(name)||(!name&&/^abuja$/i.test(city))?"Federal Capital Territory":states.find(t=>t.toLowerCase()===name)||"";
  const qty=read("tonnes");
  const arrangement=read("arrangement").toLowerCase();
  const freq=read("frequency").toLowerCase();
  return {state,city,tonnes:/^\d{1,6}(\.\d{1,3})?$/.test(qty)&&Number(qty)>0?qty:"",
    arrangement:/^(deliver|delivery|delivered|delivery to site)$/.test(arrangement)?arrangements[0]:
    /^(pick[- ]?up|collect|collection|self collection)$/.test(arrangement)?arrangements[1]:/^(either|open|open to either)$/.test(arrangement)?arrangements[2]:"",
    frequency:/^one[ -]?off|^single/.test(freq)?"Once":frequencies.find(t=>t.toLowerCase()===freq)||""};
}
function PopupReceipt({receipt:r,code,reset}:{receipt:Receipt;code:string;reset:()=>void}){
  const [notice,inform]=useState(""),[busy,wait]=useState(false);
  const [writing,write]=useState(false);
  const lines=["HYSON","Private enquiry receipt",r.reference,display(r.recorded)+" WAT",topics[r.details.kind][0],"",
      ...labels.filter(k=>r.details[k]).map(k=>names[k]+" — "+r.details[k]),r.details.estimating?"Quantity still being estimated.":"",
      "This record confirms receipt only. Prices, availability and dates remain unconfirmed.","",
      "Private follow-up code",code,"Visit the Hyson contact form, choose Follow up and enter your reference and private code. Keep this receipt secure."];
  const download=()=>{
    const a=document.createElement("a");
    const href=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));
    a.href=href;a.download=r.reference+".txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),2500);
  };
  return <div className="hd-receipt">
    <Check size={34} aria-hidden="true"/><p role="status">{topics[r.details.kind][0]} received on {display(r.recorded)} WAT.</p>
    <p className="hd-label">Reference</p><strong>{r.reference}</strong>
    <div className="hd-row">
      <button className="hd-ghost" onClick={async()=>{try{await navigator.clipboard.writeText(r.reference);inform("Reference copied.")}catch{inform("Select the reference above to copy it manually.")}}}>Copy reference</button>
      <button className="hd-ghost" onClick={download}><Download size={16}/>Download receipt</button>
    </div>
    <p className="hd-small">{r.ack==="accepted"?"The mail service accepted your acknowledgement. Save this receipt too.":r.ack==="failed"?"The email service did not confirm your acknowledgement. Save this receipt for follow-up.":"No acknowledgement email was sent. Please save your receipt."} The file contains your private follow-up code. Keep it secure.</p>
    <details className="plain"><summary>View or copy private receipt</summary><textarea readOnly rows={10} aria-label="Private receipt" value={lines.join("\n")} onFocus={e=>e.target.select()}/></details>
    <RecordDetail row={r.details}/>
    {r.details.kind==="supply"&&<p>Price, supply and availability remain unconfirmed.</p>}
    <div className="hd-row">
      <button className="hd-primary" onClick={()=>{write(!writing);inform("")}}>{writing?"Cancel follow-up":"Follow up on this enquiry"}</button>
      <button className="hd-ghost" type="button" onClick={reset}>New enquiry</button>
    </div>
    {writing&&<form onSubmit={async e=>{
      e.preventDefault();const message=new FormData(e.currentTarget).get("message");wait(true);
      try {await ask("followup",{message,receiptKey:code,reference:r.reference});inform("Your message has been added to this enquiry.");write(false);}
      catch(e){inform(readableError(e))}finally{wait(false)}
    }}>
      <label>Message for the team<textarea name="message" required maxLength={1200} rows={4}/></label>
      <button className="hd-primary" disabled={busy}>Send follow-up</button>
    </form>}
    <p role="status">{notice}</p>
  </div>;
}
export function Enquiry({kind}:{kind:string}) {
  const [topic,choose]=useState<Kind>(firstKind(kind));
  const [review,setReview]=useState<ResponseRow|null>(null);
  const [receipt,confirmRef]=useState<Receipt|null>(null);
  const [recover,setRecover]=useState(false),[saved,setSaved]=useState("");
  const [config,configure]=useState({mailReady:false,whatsapp:""});
  const [error,setError]=useState(""),[busy,send]=useState(false);
  const start=useRef<HTMLHeadingElement>(null);
  const token=useRef("");
  const [fields,change]=useState<Record<string,string>>({});
  const [estimating,estimate]=useState(false);
  const [accepted,consent]=useState(false),[emailCopy,copy]=useState(false);
  const [optional,setOptional]=useState(false);
  const supply=topic==="supply";
  const commercial=["supplier","supply","logistics","partnership"].includes(topic);
  const careers=topic==="careers";
  const personal=["general","media"].includes(topic);
  function switchTopic(v:Kind) {
    choose(v);setReview(null);confirmRef(null);setError("");consent(false);copy(false);setRecover(false);
  }
  useEffect(()=>{
    switchTopic(firstKind(kind));
    const values=fromQuery(window.location.search);
    if(new URLSearchParams(window.location.search).get("followup")==="1"||window.location.hash==="#followup")setRecover(true);
    change(old=>({...old,...Object.fromEntries(Object.entries(values).filter(([,v])=>v))}));
    const q=new URLSearchParams(window.location.search);
    const service=(q.get("service")||q.get("sector")||"").toLowerCase();
    if(kind==="logistics"&&["storage","haulage","marine"].includes(service))change(old=>({...old,logisticsSector:service[0].toUpperCase()+service.slice(1)}));
    setOptional(!!(values.arrangement||values.frequency));
    try{setSaved(sessionStorage.getItem(receiptStorage)||"")}catch{}
    fetch("/api/desk?public=1").then(r=>r.json()).then(data=>{
      const {mailReady,whatsapp}=data as typeof config;
      configure({mailReady:mailReady===true,whatsapp:/^\d{9,14}$/.test(whatsapp)?whatsapp:""});
    }).catch(()=>{});
  },[kind]);
  const attr=(name:string,slot=name)=>({name,value:fields[slot]||"",onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>{const v=e.target.value;change(old=>({...old,[slot]:v}));setError("")}});
  function pick(label:string,name:string,options:string[],required=false) {
    return <label>{label}<select {...attr(name)} required={required}>
      <option value="">{required?"Select a state or FCT":"No preference"}</option>
      {options.map(i=><option key={i}>{i}</option>)}
    </select></label>;
  }
  function focusStart(){requestAnimationFrame(()=>start.current?.focus())}
  function prepare(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const f=new FormData(e.currentTarget);
    if(!fields.email?.trim()&&!fields.phone?.trim()){setError("Enter either an email address or a telephone number.");return;}
    if(fields.phone && !/^\d{7,15}$/.test(fields.phone.replace(/\D/g,""))){setError("Enter a telephone number with 7 to 15 digits.");return;}
    const item={kind:topic,...Object.fromEntries(f),accept:accepted,estimating:supply&&estimating,emailCopy:!!fields.email&&emailCopy&&config.mailReady} as unknown as ResponseRow;
    token.current=newReceiptKey();
    setError("");setReview(item);focusStart();
  }
  async function issue(mode:"submit"|"recover",secret:string,ref="") {
    if(busy)return;
    send(true);setError("");
    if(mode==="submit"){
      try {sessionStorage.setItem(receiptStorage,secret)} catch {}
      setSaved(secret);
    }
    try {
      const r=await ask(mode,{...(mode==="submit"?review:{reference:ref}),receiptKey:secret});
      token.current=secret;setSaved(secret);confirmRef(r);setRecover(false);setReview(null);focusStart();
      try{sessionStorage.setItem(receiptStorage,secret)}catch{}
    } catch(e){setError(readableError(e));}
    finally{send(false)}
  }
  return <section id="enquiry" className="hy-desk hd-form">
    <div className="hd-wrap hd-intake">
      <aside>
        <p className="hd-label">{receipt?"Received":review?"Review your details":recover?"Your receipt":"Get in touch"}</p>
        <h1 tabIndex={-1} ref={start}>{receipt?"Thank you.":review?"Ready to send?":recover?"Follow up":topics[topic][1]}</h1>
        <p>{receipt?"Keep your receipt for any follow-up.":review?"Check your information before sending it to the team.":recover?"Use your downloaded receipt or recover the last submission from this tab.":topics[topic][2]}</p>
        {!receipt&&!review&&!recover&&<>
          <label>Enquiry type<select value={topic} onChange={e=>switchTopic(firstKind(e.target.value))}>
            {Object.entries(topics).map(([k,t])=><option value={k} key={k}>{t[0]}</option>)}
          </select></label>
          <button type="button" className="hd-inline" onClick={()=>{setRecover(true);setError("");focusStart()}}>Follow up on an enquiry</button>
          {config.whatsapp&&<p><a href={"https://wa.me/"+config.whatsapp} target="_blank" rel="noreferrer">Contact Hyson on WhatsApp</a></p>}
        </>}
      </aside>
      <div>
        {receipt?<PopupReceipt receipt={receipt} code={token.current} reset={()=>{change({});estimate(false);setOptional(false);switchTopic(topic);focusStart()}}/>:recover?
        <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void issue("recover",String(f.get("key")).trim(),String(f.get("ref")).trim())}}>
          {saved&&<button type="button" className="hd-ghost hd-last" disabled={busy} onClick={()=>issue("recover",saved)}>Recover last receipt from this tab</button>}
          <div className="hd-fields"><label className="hd-full">Enquiry reference<input required name="ref" maxLength={40} placeholder="HY-…" autoComplete="off"/></label>
          <label className="hd-full">Private code from your receipt<input type="password" name="key" required maxLength={50} autoComplete="off"/></label></div>
          <p className="hd-small">For an older reference or a lost code, use <a href="/contact/general">general enquiries</a>. Never include your private code in a message.</p>
          <div className="hd-row"><button className="hd-primary" disabled={busy}>Open receipt</button>
            <button type="button" className="hd-ghost" onClick={()=>{setRecover(false);setError("")}}>Back</button></div>
        </form>:<>
        <form hidden={!!review} onSubmit={prepare}>
          {supply&&<><h3>Your requirement</h3>
            <div className="hd-fields">
              {pick("Destination state or FCT","state",states,true)}
              <label>Town or city (optional)<input {...attr("city")} maxLength={100}/></label>
              <div><label>Approx. tonnes per load<input {...attr("tonnes")} type="number" min="0.001" step="0.001" max="999999.999" inputMode="decimal" disabled={estimating} required={!estimating} placeholder="e.g. 20"/></label>
                <label className="hd-tick hd-est"><input type="checkbox" name="estimating" checked={estimating} onChange={e=>estimate(e.target.checked)}/>Still estimating</label>
              </div>
              <label>When do you need it?<input {...attr("timeframe")} maxLength={120} required placeholder="Date, period or flexible"/></label>
            </div>
          </>}
          <h3>{supply?"Who should we reply to?":"Your details"}</h3>
          <div className="hd-fields">
            {!careers&&<label>{commercial?"Company name":"Organisation (optional)"}<input {...attr("company")} autoComplete="organization" required={commercial} maxLength={140}/></label>}
            <label>Full name<input required {...attr("name")} autoComplete="name" maxLength={120} pattern=".*\S.*"/></label>
            {careers&&<label>Area of interest<input {...attr("sector","role")} required maxLength={100}/></label>}
            <div className="hd-full hd-reply" id="hyson-reply">Enter an email address or a telephone number.</div>
            <label>Email address<input type="email" {...attr("email")} autoComplete="email" aria-describedby="hyson-reply" maxLength={254} required={!fields.phone||emailCopy}/></label>
            <label>Telephone<input type="tel" {...attr("phone")} autoComplete="tel" aria-describedby="hyson-reply" maxLength={32} placeholder="+234"/></label>
            {!personal&&!supply&&pick("State or FCT (optional)","state",states)}
            {!personal&&!supply&&<label>Town or city (optional)<input {...attr("city")} maxLength={100}/></label>}
            {topic==="logistics"&&<label className="hd-full">Business category (optional)<select {...attr("sector","logisticsSector")}>
              <option value="">Select a service</option>{["Storage","Haulage","Marine","Terminal operations","Other"].map(service=><option key={service}>{service}</option>)}
            </select></label>}
            {commercial&&!supply&&topic!=="logistics"&&<label className="hd-full">Business category (optional)<input {...attr("sector")} maxLength={100}/></label>}
            {!supply&&<label className="hd-full">{{careers:"Brief professional background",supplier:"Products and capabilities",logistics:"Services and coverage",partnership:"Partnership proposal",supply:"",media:"Media request",general:"Message"}[topic]}<textarea {...attr("message",topic+"Message")} rows={4} maxLength={1800} required/></label>}
            <label className="hd-trap" aria-hidden="true">Leave empty<input type="text" name="website" tabIndex={-1} autoComplete="off"/></label>
          </div>
          {supply&&<details className="hd-options" open={optional} onToggle={e=>setOptional(e.currentTarget.open)}>
            <summary>Frequency, transport and other details (optional)</summary>
            <div className="hd-fields">
              {pick("Purchase frequency","frequency",frequencies)}
              {pick("Supply arrangement","arrangement",arrangements)}
              <label className="hd-full">Business category<input {...attr("sector")} maxLength={100} placeholder="e.g. LPG filling plant"/></label>
              <label className="hd-full">Additional information<textarea {...attr("message",topic+"Message")} rows={3} maxLength={1800}/></label>
            </div>
          </details>}
          <p className="hd-small">Please leave out banking details, identity numbers and confidential information.</p>
          {config.mailReady&&<label className="hd-tick"><input type="checkbox" name="emailCopy" checked={emailCopy} onChange={e=>copy(e.target.checked)}/>Send a reference by email</label>}
          <label className="hd-tick"><input name="accept" type="checkbox" required checked={accepted} onChange={e=>consent(e.target.checked)}/><span>I agree that Hyson may use these details to review and respond to my {careers?"career interest":"enquiry"}. See the <a href="/privacy" target="_blank" rel="noopener noreferrer">privacy notice</a>.</span></label>
          <button type="submit" className="hd-primary">Review details</button>
        </form>
        {review&&<div className="hd-review">
          <h3>{topics[topic][0]}</h3><RecordDetail row={review}/>
          <p className="hd-small">{review.emailCopy?"An email acknowledgement has been requested.":"Please save the receipt after sending. No automatic email will be sent."}</p>
          <div className="hd-row"><button className="hd-primary" disabled={busy} onClick={()=>issue("submit",token.current)}>{busy?"Sending…":careers?"Register interest":"Send enquiry"}</button>
            <button className="hd-ghost" disabled={busy} onClick={()=>{setReview(null);setError("");focusStart()}}>Edit details</button>
            {error&&saved&&<button className="hd-ghost" disabled={busy} onClick={()=>issue("recover",saved)}>Recover receipt</button>}</div>
        </div>}
        </>}
        {error&&<p role="alert" className="hd-error">{error}</p>}
      </div>
    </div>
  </section>;
}

const shelves = {posts:"Articles & news", jobs:"Vacancies", faqs:"Approved answers", intro:"About Hyson", contact:"Contact email"};
type Shelf = keyof typeof shelves;
type Snapshot={body:string;title:string;category:string;image?:string;sources?:{title:string;url:string}[];date?:string;updated?:string};
type Entry=Snapshot & {kind:Shelf;live:number;id?:string;revised?:number;isDraft?:boolean;current?:Snapshot;prior?:Snapshot};
type Log = {created:number;event:string;subject:string;actor:string};
type Desk = {mailReady:boolean;leads:Lead[];entries:Entry[];events:Log[]};
type Save = (act:string,payload:unknown,message:string)=>Promise<boolean>;
const tabNames = ["Overview","Enquiries","Publishing","Activity"];
const today = () => new Date().toLocaleDateString("sv-SE", {timeZone:"Africa/Lagos"});
const closed = (l:Lead) => ["Lost","Won","Closed"].includes(l.stage);
const dueNow = (l:Lead) => !closed(l) && !!l.followup && l.followup<=today();
const waiting = (l:Lead) => (l.replies?.length||0)>(l.seen||0);
const isRecurring=(l:Lead)=>["Weekly","Fortnightly","Monthly","Quarterly"].includes(l.frequency);
const isWon=(l:Lead)=>l.kind==="supply" && l.stage==="Won" && l.verified && !!l.agreement && Number(l.sold)>0;
const tonnage=(rows:Lead[],agreed=false)=>rows.reduce((sum,l)=>sum+Math.round(Number((agreed?l.sold:l.tonnes)||0)*1000),0)/1000;
const ton=(n:number)=>n.toLocaleString("en-GB",{maximumFractionDigits:3})+" t";
function analyse(leads:Lead[]){
  const buyers=leads.filter(l=>l.kind==="supply");
  const open=buyers.filter(l=>!closed(l));
  const won=buyers.filter(isWon);
  const lost=buyers.filter(l=>l.stage==="Lost");
  const one=open.filter(l=>l.frequency==="Once");
  const repeat=open.filter(isRecurring);
  const flexible=open.filter(l=>l.frequency!=="Once"&&!isRecurring(l));
  const converted=won.length+lost.length;
  return {buyers,open,won,lost,one,repeat,flexible,openT:tonnage(open),agreedT:tonnage(won,true),
    conversion:converted?Math.round(1000*won.length/converted)/10+"%":"—",
    qualified:open.filter(l=>l.verified),upcoming:buyers.filter(l=>l.loadDate&&l.loadDate>=today()&&!["Lost","Closed"].includes(l.stage)).sort((a,b)=>a.loadDate!.localeCompare(b.loadDate!))};
}
function Pipeline({leads,visit,mailReady}:{leads:Lead[];visit:(code:string)=>void;mailReady:boolean}){
  const {buyers,open,won,lost,one,repeat,flexible,openT,agreedT,conversion,qualified,upcoming}=analyse(leads);
  const unanswered=leads.filter(waiting);
  const follow=leads.filter(l=>l.followup&&!closed(l)).sort((a,b)=>a.followup.localeCompare(b.followup));
  const pending=leads.filter(l=>l.stage==="New"||waiting(l));
  const next=pending.concat(follow.filter(l=>!pending.includes(l)));
  const segments:[string,Lead[],string][]=[["One-off",one,"Once"],["Recurring",repeat,"Recurring"],["As needed or unspecified",flexible,"Flexible"]];
  const groups:[string,string][]=[["supply","All buyers"],["supplier","Suppliers"],["logistics","Logistics providers"]];
  return <>
    <section className="hd-alerts">
      <div className="hd-line"><h3>Desk alerts</h3><button className="hd-ghost" onClick={()=>visit("Unread")}>{unanswered.length} unread follow-ups</button></div>
      <p className="hd-small">{mailReady?"Email alerts configured. Confirm delivery with the recipient.":"Email alerts are off. Use this desk to check for new requests."} {leads.some(l=>l.notifications?.alert==="failed")&&"Some email alerts failed. Check the affected enquiries."}</p>
      {!next.length&&<p>No new messages or scheduled follow-ups.</p>}
      {next.slice(0,6).map(l=><button className="hd-record" key={l.id} onClick={()=>visit(l.id)}>
        <b>{l.company||l.name}</b><span>{waiting(l)?"New follow-up":l.stage==="New"?"New enquiry":l.nextAction||"Follow up"}</span>
        <span>{topics[l.kind][0]}</span><span>{l.followup||display(l.created)}</span>
      </button>)}
    </section>
    <section className="hd-pipeline">
      <p className="hd-label">Commercial review</p><h3>Buyer pipeline</h3>
      <div className="hd-row">{groups.map(([id,label])=><button className="hd-ghost" key={id} onClick={()=>visit(id)}>{label} ({leads.filter(l=>l.kind===id).length})</button>)}</div>
      <div className="hd-metrics">
        <button onClick={()=>visit("Open")}><strong>{open.length}</strong>Open requirements</button>
        <button onClick={()=>visit("Verified")}><strong>{qualified.length}</strong>Verified open leads</button>
        <button onClick={()=>visit("Confirmed")}><strong>{ton(agreedT)}</strong>Confirmed sales</button>
        <div><strong>{conversion}</strong>Win rate</div>
      </div>
      <p className="hd-small">{won.length} won and {lost.length} lost from {buyers.length} buyer enquiries. Win rate uses decided opportunities only. Confirmed tonnage requires a verified agreement, a reference and the agreed volume.</p>
      <div className="hd-stats">
        <div><h3>Open demand</h3>
          {segments.map(([title,rows,key])=><button className="hd-segment" key={key} onClick={()=>visit(key)}><span>{title} ({rows.length})</span><b>{ton(tonnage(rows))}</b></button>)}
          <p className="hd-small">{ton(openT)} for one load per open enquiry. {open.filter(l=>!l.tonnes).length} still estimating. Recurring quantities are shown per load.</p>
        </div>
        <div><h3>Upcoming loads</h3>
          {!upcoming.length&&<p>Set a proposed load date on a buyer record to plan a call.</p>}
          {upcoming.slice(0,8).map(l=><button className="hd-segment" key={l.id} onClick={()=>visit(l.id)}><span>{l.company} · {isWon(l)?"Won":"Proposed"}</span><b>{l.loadDate}</b></button>)}
          {upcoming.length>8&&<button className="hd-ghost" onClick={()=>visit("Upcoming")}>See all dates</button>}
        </div>
      </div>
    </section>
  </>;
}
const blankEntry = (kind:Shelf):Entry => ({kind,title:"",body:"",category:"",live:0});
function Activity({rows}:{rows:Log[]}) {
  return <div className="hd-log">{rows.map((l,i)=><div key={i}>
    <time>{display(l.created)}</time><strong>{l.event}</strong><span>{l.subject}</span><span>{l.actor}</span></div>)}</div>;
}
function ConfirmDelete({work,busy,text="Delete"}:{work:()=>void;busy:boolean;text?:string}) {
  const [ask,setAsk]=useState(false);
  return ask ? <div className="hd-delete"><span>This action is permanent.</span>
    <button type="button" className="hd-danger" disabled={busy} onClick={work}>Confirm {text.toLowerCase()}</button>
    <button type="button" className="hd-ghost" disabled={busy} onClick={()=>setAsk(false)}>Cancel</button></div>
    : <button type="button" disabled={busy} className="hd-danger" onClick={()=>setAsk(true)}><Trash2 size={16} aria-hidden="true"/>{text}</button>;
}
function LeadView({lead,save,busy,close}:{lead:Lead;save:Save;busy:boolean;close:()=>void}) {
  const [edit,update] = useState(lead);
  return <form className="hd-inspect" onSubmit={async e=>{
      e.preventDefault();
      const {id,revised,stage,verified,agreement,sold,nextAction,reason,loadDate,notes,followup}=edit;
      if(await save("update",{id,revised,stage,verified,agreement,sold,nextAction,reason,loadDate,notes,followup},"Enquiry updated."))close();
    }}>
    <div className="hd-line"><h3>{topics[lead.kind][0]}</h3>
      <button type="button" className="hd-ghost" aria-label="Close enquiry" onClick={close}><X size={18} aria-hidden="true"/></button></div>
    <p className="hd-small">{lead.id} &nbsp; {display(lead.created)} WAT</p>
    <RecordDetail row={lead}/>
    {!!lead.replies?.length&&<section className="hd-messages">
      <h3>Visitor follow-ups</h3>
      {lead.replies.map((msg,i)=><div key={i}><b>{display(msg.created)} WAT {i>=(lead.seen||0)?"· New":""}</b><p>{msg.message}</p></div>)}
      <p className="hd-small">Saving the record marks these messages as read.</p>
    </section>}
    <p className="hd-small">Internal notification — {lead.notifications?.alert||"off"}. Receipt email — {lead.notifications?.ack||"off"}. Accepted means the mail service received the request.</p>
    <div className="hd-fields">
      <label>Status<select value={edit.stage} onChange={e=>update({...edit,stage:e.target.value,reason:""})}>{stageNames.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Follow up on<input type="date" value={edit.followup} onChange={e=>update({...edit,followup:e.target.value})}/></label>
      {lead.kind==="supply"&&<label>Proposed load date<input type="date" value={edit.loadDate||""} onChange={e=>update({...edit,loadDate:e.target.value})}/></label>}
      <label>Next action<input maxLength={180} value={edit.nextAction||""} onChange={e=>update({...edit,nextAction:e.target.value})}/></label>
      <label className="hd-full hd-tick"><input type="checkbox" checked={!!edit.verified} required={["Qualified","Won"].includes(edit.stage)} onChange={e=>update({...edit,verified:e.target.checked})}/>{edit.stage==="Won"?"I have verified the signed agreement.":"I have verified this contact and their interest."}</label>
      {edit.stage==="Won"&&<>
        <label>Agreement reference<input required maxLength={160} value={edit.agreement||""} onChange={e=>update({...edit,agreement:e.target.value})}/></label>
        {lead.kind==="supply"&&<label>Agreed tonnes<input type="number" min="0.001" step="0.001" max="999999.999" required value={edit.sold||""} onChange={e=>update({...edit,sold:e.target.value})}/></label>}
      </>}
      <label className="hd-full">Reason for stage change{edit.stage==="Lost"?" (required)":""}<input required={edit.stage==="Lost"} maxLength={220} value={edit.reason||""} onChange={e=>update({...edit,reason:e.target.value})}/></label>
      <label className="hd-full">Private notes<textarea rows={5} maxLength={4000} value={edit.notes} onChange={e=>update({...edit,notes:e.target.value})}/></label>
    </div>
    {!!lead.events?.length&&<details className="hd-options"><summary>Stage history</summary>
      {lead.events.map((v,i)=><p key={i} className="hd-small">{display(v.at)} · {v.stage} {v.reason&&"— "+v.reason}</p>)}</details>}
    <div className="hd-row"><button className="hd-primary" disabled={busy}>Save changes</button>
      <ConfirmDelete busy={busy} work={async()=>{if(await save("deleteLead",{id:lead.id,revised:lead.revised},"Enquiry deleted."))close()}}/>
    </div>
  </form>;
}
function exportRows(leads:Lead[]) {
  function protect(s:string) {
    const cell = /^[\s\u0000-\u001f]*[=+@-]/.test(s) ? "'"+s : s;
    return '"'+cell.replaceAll('"','""')+'"';
  }
  const data = [["Reference","Received UTC","Enquiry",...labels.map(k=>names[k]),"Status","Follow-up","Load date","Next action","Verified","Confirmed t","Stage reason"],
    ...leads.map(l=>[l.id,new Date(l.created).toISOString(),topics[l.kind][0],...labels.map(k=>l[k]||""),l.stage,l.followup,l.loadDate||"",l.nextAction||"",l.verified?"Yes":"No",isWon(l)?l.sold||"":"",l.reason||""])];
  const csv = data.map(r=>r.map(protect).join(",")).join("\r\n");
  const href = URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href=href; link.download="hyson-enquiries-"+today()+".csv";link.click();setTimeout(()=>URL.revokeObjectURL(href),2000);
}
function InboxView({leads,save,busy,initial}:{leads:Lead[];save:Save;busy:boolean;initial:string}) {
  const [active,open] = useState(initial.startsWith("HY-")?initial:"");
  const [q,search] = useState("");
  const buyerFilters=["Open","Verified","Confirmed","Recurring","Once","Flexible","Upcoming"];
  const register=Object.hasOwn(topics,initial);
  const [kind,filterKind]=useState(register?initial:buyerFilters.includes(initial)?"supply":"");
  const [stage,filter]=useState(register||active?"":initial);
  const [state,region] = useState("");
  const [limit,show] = useState(30);
  const current = leads.find(l=>l.id===active);
  function match(l:Lead) {
    if(!stage)return true;
    if(stage==="Unread")return waiting(l);
    if(stage==="Due")return dueNow(l);
    if(stage==="Confirmed")return isWon(l);
    if(stage==="Upcoming")return l.kind==="supply"&&l.loadDate&&l.loadDate>=today()&&!["Lost","Closed"].includes(l.stage);
    if(!buyerFilters.includes(stage))return l.stage===stage;
    if(closed(l)||l.kind!=="supply")return false;
    if(stage==="Verified")return l.verified;
    if(stage==="Once")return l.frequency==="Once";
    if(stage==="Recurring")return isRecurring(l);
    if(stage==="Flexible")return !isRecurring(l)&&l.frequency!=="Once";
    return true;
  }
  const filtered = leads.filter(l=>(!kind || l.kind===kind) && (!state || l.state===state) &&
    match(l) &&
    [l.id,l.name,l.company,l.email,l.phone,l.city,l.message,l.sector].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  if(current)return <LeadView key={current.id+"-"+current.revised} lead={current} save={save} busy={busy} close={()=>open("")}/>;
  return <>
    <div className="hd-line"><h3>Enquiries ({filtered.length})</h3>
      <button className="hd-ghost" disabled={!filtered.length||busy} onClick={async()=>{
        if(await save("export",null,"CSV prepared. Store exported contact details securely."))exportRows(filtered);
      }}><Download size={16} aria-hidden="true"/>Export filtered CSV</button></div>
    <div className="hd-tools">
      <label><span><Search size={14} aria-hidden="true"/> Search</span><input type="search" value={q} onChange={e=>search(e.target.value)} placeholder="Name, reference, company"/></label>
      <label>Type<select value={kind} onChange={e=>{filterKind(e.target.value);if(buyerFilters.includes(stage))filter("")}}><option value="">All types</option>{Object.entries(topics).map(([k,t])=><option value={k} key={k}>{t[0]}</option>)}</select></label>
      <label>Status<select value={stage} onChange={e=>filter(e.target.value)}><option value="">All statuses</option><option value="Due">Due for follow-up</option><option value="Unread">Unread replies</option>{(!kind||kind==="supply")&&buyerFilters.map(s=><option key={s} value={s}>Buyers · {s}</option>)}{stageNames.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>State or FCT<select value={state} onChange={e=>region(e.target.value)}><option value="">All areas</option>{states.map(s=><option key={s}>{s}</option>)}</select></label>
    </div>
    {!filtered.length&&<p className="hd-empty">{leads.length?"No enquiries match these filters.":"Completed submissions will appear here."}</p>}
    {filtered.slice(0,limit).map(l=><button key={l.id} className="hd-record" onClick={()=>open(l.id)}>
      <span><b>{l.company||l.name}</b><small>{l.id}</small></span>
      <span>{topics[l.kind][0]}<small>{l.tonnes?l.tonnes+" t · ":l.estimating?"Estimating · ":""}{l.state}</small>{l.kind==="supply"&&<small>{l.frequency||"Unspecified"} · {l.timeframe}</small>}</span>
      <span>{l.stage}{waiting(l)&&<small className="hd-due">New follow-up</small>}{l.followup&&!closed(l)&&<small className={dueNow(l)?"hd-due":""}>Follow up {l.followup}</small>}</span>
      <span>{display(l.created)}{l.nextAction&&<small>{l.nextAction}</small>}{l.loadDate&&<small>Load date {l.loadDate}</small>}</span>
    </button>)}
    {filtered.length>limit&&<button className="hd-ghost" onClick={()=>show(limit+30)}>Show more</button>}
  </>;
}
const pictures=["archive","cooking","driver","gas","land","plant","port","road","safety","tanks","team","trade","voyage"];
function FaqPreview({item}:{item:Entry}){
  const [q,set]=useState("");
  const [result,show]=useState<{text:string;label:string;link:string;source?:string}|null>(null);
  useEffect(()=>{
    let active=true;
    if(item.title.trim() && item.body.trim()) {
      import("./knowledge").then(({answer})=>{
        if(active)show(answer(q||item.title,"",[{title:item.title,body:item.body}]));
      }).catch(()=>{if(active)show(null)});
    } else show(null);
    return ()=>{active=false};
  },[item.title,item.body,q]);
  return <section className="hd-preview">
    <h3>Ask Hyson preview</h3>
    <label>Try another phrasing<input value={q} placeholder={item.title||"Enter a question above"} onChange={e=>set(e.target.value)} maxLength={450}/></label>
    {result?<><p className="hd-small">{result.source==="faq"?"Draft answer selected":"Another route or safeguard takes priority"}</p><p>{result.text}</p>{result.link&&<a target="_blank" rel="noreferrer" href={result.link}>{result.label}</a>}</>:<p className="hd-small">Add a question and answer to see what visitors will receive.</p>}
  </section>;
}
function Preview({item}:{item:Entry}){
  const stamp=today();
  return <section className="hd-preview">
    <p className="hd-label">Visitor preview</p>
    {item.kind==="posts"&&<>
      <img src={item.image||"/trade.webp"} alt=""/>
      <p className="hd-small">{item.category} · {item.current?.date||item.date||stamp} · Updated {stamp}</p>
    </>}
    <h3>{item.title}</h3>
    {item.body.split(/\n\s*\n/).map((paragraph,i)=>paragraph.startsWith("## ")?<h4 key={i}>{paragraph.slice(3)}</h4>:<p key={i}>{paragraph}</p>)}
    {item.sources?.filter(s=>/^https:\/\//i.test(s.url)).map((s,i)=><p key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></p>)}
  </section>;
}
function Publishing({entries,save,busy}:{entries:Entry[];save:Save;busy:boolean}) {
  const [shelf,choose] = useState<Shelf>("posts");
  const [item,edit] = useState<Entry|null>(null);
  const [peek,preview]=useState(false);
  const singleton = shelf==="intro" || shelf==="contact";
  const selected = entries.filter(i=>i.kind===shelf);
  const original=articles.find(a=>a.slug===item?.id);
  const source:Entry[]=articles.filter(a=>shelf==="posts"&&!selected.some(i=>a.slug===i.id))
    .map(a=>({id:a.slug,kind:shelf,body:a.body,title:a.title,category:a.category,live:1,revised:0,
      date:a.date,image:a.image,sources:a.sources,current:a}));
  function close(){edit(null);preview(false)}
  const submit=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(!item)return;
    const live=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="publish";
    const {kind,id,body,title,category,revised,image,sources}=item;
    if(await save("write",{kind,id,body,title,category,revised,image,sources,live},live?"Published to this site's audience.":"Draft saved. The current site is unchanged."))close();
  };
  function restore(target:Snapshot) {
    if(!item)return;
    edit({...item,title:target.title,category:target.category,body:target.body,image:target.image,sources:target.sources});
    preview(true);
  }
  const revert=item?.prior||(item?.revised&&original);
  if(item)return <form onSubmit={submit} className="hd-inspect">
    <div className="hd-line"><h3>{shelves[shelf]}</h3><button type="button" className="hd-ghost" onClick={close}>Cancel</button></div>
    {(item.current||original)&&<div className="hd-editinfo">
      <p className="hd-small">Current site version · {(item.current||original)?.title||shelves[shelf]}{shelf==="posts"&&" · Published "+(item.current||original)?.date+" · Updated "+(item.current?.updated||original?.date)}</p>
      <div className="hd-row">
        {(item.current||original)&&<button type="button" className="hd-ghost" onClick={()=>restore((item.current||original)!)}>Load current version</button>}
        {revert&&<button type="button" className="hd-ghost" onClick={()=>restore(revert)}>Load previous version</button>}
        {item.isDraft&&item.current&&<button type="button" className="hd-ghost" disabled={busy} onClick={async()=>{
          if(await save("discard",{id:item.id,revised:item.revised},"Saved draft discarded. The published entry is unchanged."))close();
        }}>Discard saved draft</button>}
      </div>
      <p className="hd-small">Review any restored wording, then publish to make the change visible.</p>
    </div>}
    {shelf==="faqs"&&<p className="hd-small">Use a question and a plain-language answer. Publish only information suitable for all site visitors.</p>}
    <div className="hd-fields">
      {!singleton&&<label className="hd-full">{shelf==="faqs"?"Question":"Title"}<input value={item.title} onChange={e=>edit({...item,title:e.target.value})} maxLength={180} required/></label>}
      {shelf==="posts"&&<>
        <label>Category<input list="hd-cats" value={item.category} onChange={e=>edit({...item,category:e.target.value})} maxLength={50} required/>
          <datalist id="hd-cats">{[...new Set([...articles.map(a=>a.category),"Company news","Announcements"])].map(c=><option value={c} key={c}/>)}</datalist></label>
        <label>Cover image<select value={item.image||"/trade.webp"} onChange={e=>edit({...item,image:e.target.value})}>
          {pictures.map(v=><option key={v} value={"/"+v+".webp"}>{v.charAt(0).toUpperCase()+v.slice(1)}</option>)}
        </select></label>
      </>}
      {shelf==="contact"
        ?<label className="hd-full">Approved contact email<input required type="email" maxLength={254} value={item.body} onChange={e=>edit({...item,body:e.target.value})}/></label>
        :<label className="hd-full">{{posts:"Article text",jobs:"Description and application instructions",faqs:"Answer",intro:"Company introduction"}[shelf]}
          <textarea required maxLength={shelf==="intro"?1100:12000} rows={shelf==="posts"?15:6} value={item.body} onChange={e=>edit({...item,body:e.target.value})}/>
        </label>}
    </div>
    {shelf==="posts"&&<>
      <p className="hd-small">Separate paragraphs with a blank line. Begin a section heading with ## and a space. Use secure HTTPS source links.</p>
      {(item.sources||[]).map((source,i)=><div className="hd-refline" key={i}>
        <label>Source title<input required value={source.title} maxLength={150} onChange={e=>edit({...item,sources:item.sources?.map((r,j)=>i===j?{...r,title:e.target.value}:r)})}/></label>
        <label>Source link<input type="url" pattern="https://.*" required value={source.url} maxLength={800} onChange={e=>edit({...item,sources:item.sources?.map((r,j)=>i===j?{...r,url:e.target.value}:r)})}/></label>
        <button className="hd-ghost" type="button" aria-label={"Remove source "+(i+1)} onClick={()=>edit({...item,sources:item.sources?.filter((_,j)=>i!==j)})}><X size={16}/></button>
      </div>)}
      <button className="hd-ghost" type="button" disabled={(item.sources?.length||0)>=12} onClick={()=>edit({...item,sources:[...item.sources||[],{title:"",url:""}]})}>Add source</button>
    </>}
    {shelf==="faqs"?<FaqPreview item={item}/>:peek&&<Preview item={item}/>}
    <p className="hd-small">Saving a draft leaves the published version in place. Publishing updates the current site audience immediately.</p>
    <div className="hd-row">
      <button className="hd-ghost" disabled={busy} value="draft" type="submit">Save draft</button>
      {shelf!=="faqs"&&<button className="hd-ghost" type="button" onClick={()=>preview(!peek)}>{peek?"Hide preview":"Preview"}</button>}
      <button className="hd-primary" disabled={busy} type="submit" value="publish">Publish on site</button>
      {!!item.revised&&<ConfirmDelete busy={busy} text={original?"Restore original":"Delete entry"} work={async()=>{
        if(await save("deleteEntry",{id:item.id,revised:item.revised},"Entry removed."))close()
      }}/>}
    </div>
  </form>;
  return <>
    <div className="hd-line">
      <label>Content area<select value={shelf} onChange={e=>choose(e.target.value as Shelf)}>{Object.entries(shelves).map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></label>
      {(!singleton||!selected.length)&&<button className="hd-primary" onClick={()=>edit(blankEntry(shelf))}><FilePenLine size={16} aria-hidden="true"/>Add entry</button>}
    </div>
    {!selected.length&&!source.length&&<p className="hd-empty">No custom entries in this section yet.</p>}
    {[...selected,...source].map(i=><button key={i.id} className="hd-story" onClick={()=>edit(i)}>
      <strong>{i.title||i.body.slice(0,110)}</strong><span>{!i.revised?"Original":i.live?(i.isDraft?"Live + draft":"Published"):"Draft"}</span><span>Edit</span>
    </button>)}
  </>;
}
export function Admin() {
  const [desk,setDesk]=useState<Desk|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,warning]=useState("");
  const [status,notice]=useState("");
  const [tab,chooseTab]=useState(0);
  const [initial,filter]=useState("");
  const busyRef=useRef(false);
  const run:Save=async(action,payload,message)=>{
    if(busyRef.current)return false;
    busyRef.current=true;setBusy(true);warning("");notice("");
    let saved=false;
    try {
      if(action!=="list") {await ask(action,payload);saved=true;}
      const data = await ask("list");
      let more = data.more;
      while(more) {
        const next = await ask("list",data.leads.length);
        more=next.more;
        data.leads.push(...next.leads);
      }
      setDesk(data);
      notice(message);
      return true;
    } catch (e) {
      warning((saved?"Change recorded. Refresh before making further edits. ":"")+readableError(e));
      if(!saved&&action==="list")setDesk(null);
      return saved;
    } finally {busyRef.current=false;setBusy(false);}
  };
  useEffect(()=>{void run("list",0,"")},[]);
  const leads=desk?.leads||[];
  const supply=leads.filter(l=>l.kind==="supply");
  const total=supply.reduce((sum,l)=>sum+Math.round(Number(l.tonnes)*1000),0)/1000;
  const byState: Record<string,number>={};
  for(const l of supply)if(l.state)byState[l.state]=(byState[l.state]||0)+1;
  const ranked=Object.entries(byState).sort((a,b)=>b[1]-a[1]);
  function show(n:number,stage=""){chooseTab(n);filter(stage);notice("");warning("");}
  return <section className="hy-desk hd-admin">
    <div className="hd-wrap">
      <div className="hd-line"><div><p className="hd-label"><LockKeyhole size={14} aria-hidden="true"/> Authorised access</p><h1>Hyson desk</h1></div>
        <button className="hd-ghost" disabled={busy} onClick={()=>run("list",0,"Desk refreshed.")}><RefreshCw size={16} aria-hidden="true"/>Refresh</button></div>
      {error&&<p role="alert" className="hd-error">{error} {!desk&&<a href="/signin-with-chatgpt?return_to=/admin" target="_top">Sign in with ChatGPT</a>}</p>}
      <div role="status" className="hd-notice">{busy?"Updating desk…":status}</div>
      {desk&&<>
      <div className="hd-tabs">{tabNames.map((t,i)=><button key={t} disabled={busy} onClick={()=>show(i)} aria-pressed={tab===i}>{t}</button>)}</div>
      {tab===0&&<>
        <div className="hd-metrics">
          <button onClick={()=>show(1)}><Inbox aria-hidden="true"/><strong>{leads.length.toLocaleString()}</strong>Total enquiries</button>
          <button onClick={()=>show(1,"New")}><ListChecks aria-hidden="true"/><strong>{leads.filter(l=>l.stage==="New").length}</strong>New enquiries</button>
          <button onClick={()=>show(1,"Due")}><CalendarDays aria-hidden="true"/><strong>{leads.filter(dueNow).length}</strong>Follow-ups due</button>
          <div><strong>{total.toLocaleString("en-GB",{maximumFractionDigits:3})} t</strong>Volume requested</div>
        </div>
        <p className="hd-small">Totals include all stored enquiries. Requested tonnage counts one purchase per LPG enquiry, excluding repeat frequency. These are expressions of interest.</p>
        <Pipeline leads={leads} visit={code=>show(1,code)} mailReady={desk.mailReady}/>
        <div className="hd-stats">
          <div><h3>By enquiry type</h3>
            {Object.entries(topics).map(([k,t])=><div className="hd-line" key={k}>{t[0]} <b>{leads.filter(l=>l.kind===k).length}</b></div>)}
          </div>
          <div><h3>Buyers by state</h3>
            {!ranked.length&&<p className="hd-empty">A regional breakdown will appear when visitors include their location.</p>}
            {ranked.map(([s,n])=><div className="hd-line" key={s}><span>{s}</span><meter min="0" max={supply.length} value={n}/><b>{n}</b></div>)}
          </div>
        </div>
        <h3>Recent activity</h3><Activity rows={desk.events.slice(0,6)}/>
      </>}
      {tab===1&&<InboxView leads={leads} save={run} busy={busy} initial={initial}/>}
      {tab===2&&<Publishing entries={desk.entries} save={run} busy={busy}/>}
      {tab===3&&<><h3>Activity log</h3><p className="hd-small">Latest 60 events in West Africa Time.</p><Activity rows={desk.events}/></>}
      <p className="hd-foot"><ShieldCheck size={18} aria-hidden="true"/> Owner access only. Protect contact details and delete records when no longer needed. All times in WAT.</p>
      </>}
    </div>
  </section>;
}
