import { createRequire } from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import ts from 'typescript';
const db = new DatabaseSync(':memory:');
const migrations = new URL('../drizzle/',import.meta.url);
for (const migration of fs.readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort()) {
 db.exec(fs.readFileSync(new URL(migration,migrations),'utf8'));
}
const getId = () => db.prepare("SELECT identity FROM operators").get()?.identity;
const client = {
  prepare(sql) {
    const query=db.prepare(sql);
    let values=[];
    return {
      bind(...args) { values=args;return this; },
      run() {const results=query.all(...values);return {results,meta:db.prepare("SELECT changes() as changes").get()};},
      all() {return this.run();},
      first(key) {return this.run().results[0]?.[key];}
    };
  },
  batch(statements) {
   db.exec("BEGIN");
   try {const results=statements.map(stmt=>stmt.run());db.exec("COMMIT");return results;}
   catch(e){db.exec("ROLLBACK");console.error(e);throw e;}
  }
};
const env={DB:client,HYSON_OWNER_EMAIL:'owner@example.invalid'};
const { states }=await import('../app/states.ts');
const { articles }=await import('../app/articles.ts');
let signed=null;
const mocks={'cloudflare:workers':{env},'../../states':{states},'../../articles':{articles},'../../chatgpt-auth':{getChatGPTUser:async()=>signed}};
const req=createRequire(import.meta.url);
const api={};
// Execute unchanged handler code with in-memory, test-only dependencies.
// There is no network access and no reference to the deployed database.
const {outputText}=ts.transpileModule(fs.readFileSync(new URL('../app/api/desk/route.ts',import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
const sent=[];
let rejectMail=false;
async function mockMail(url,options){
  sent.push(JSON.parse(options.body));
  return {ok:!rejectMail};
}
new Function('require','exports','fetch',outputText)(name=>mocks[name]||req(name),api,mockMail);
let assertions=0;
const test=(a,b,desc)=>{assert.deepEqual(a,b,desc);assertions++;};
const service='https://owner.test/api/desk';
const get=async()=>await (await api.GET(new Request(service+'?public=1'))).json();
const call=async(action,data,code=200,options={})=>{
 const res=await api.POST(new Request(service,{method:'POST',headers:{origin:'https://owner.test','content-type':'application/json','X-Hyson':'desk',...options},body:JSON.stringify({action,data})}));
 if(action.startsWith('planning'))test(res.headers.get('cache-control'),'private, no-store','private planning response');
 const value=await res.json();
 test(res.status,code,action+' '+JSON.stringify(value).slice(0,150));
 return value;
};
const supply = {name:'Test Contact',email:'test@example.invalid',phone:'+234 1234567890',kind:'supply',company:'Test gas',state:'Federal Capital Territory',city:'Abuja',frequency:'Weekly',arrangement:'Delivery to site',timeframe:'December',tonnes:'12.5',sector:'Filling plant',message:'Trial',accept:true,website:''};
test(await get(),{posts:[],jobs:[],faqs:[],intro:'',contact:'',mailReady:false,whatsapp:''},'public defaults');
await call('list',0,401);
await call('planning',0,401);
await call('planningAccess',0,401);
await call('planning',0,403,{origin:'https://elsewhere.test'});
test((await api.GET(new Request(service+'?planning=1'))).status,403,'planning not readable using GET');
await call('submit',supply,403,{origin:'https://elsewhere.test'});
await call('submit',{...supply,accept:false},400);
await call('submit',{...supply,website:'bot'},400);
await call('submit',{...supply,email:'broken'},400);
await call('submit',{...supply,tonnes:'0'},400);
await call('submit',{...supply,tonnes:'-1'},400);
await call('submit',{...supply,state:'XYZ'},400);
await call('submit',{...supply,company:''},400);
await call('submit',{...supply,phone:'012'},400);
await call('submit',{...supply,message:'x'.repeat(1801)},400);
const {reference}=await call('submit',supply,201);
test(/^HY-[0-9A-F]{12}$/.test(reference),true,'reference');
await call('submit',supply,409);
for(const kind of ['supplier','logistics','partnership','careers','general','media']) {
 const record={...supply,kind};
 if(kind==="logistics")record.state="Rivers";
 if(kind==="supplier")record.state="Lagos";
 if(["general","media","careers"].includes(kind)){delete record.company;delete record.phone;delete record.city;delete record.state}
 await call('submit',record,201);
}
test(db.prepare("SELECT COUNT(*) AS n FROM audit").get().n,7,'one audit per intake');
test(db.prepare("SELECT SUM(tonnes_kg) AS n FROM enquiries").get().n,12500,'requested kg');
for(let i=0;i<7;i++)await call('submit',supply,409);
await call('submit',supply,429);
test((await api.GET(new Request(service))).status,403,'closed private GET');
test(JSON.stringify(await get()).includes('Test Contact'),false,'no private details');
signed={userId:'other',email:'other@example.invalid'};
await call('list',0,403);
await call('planning',0,403);
await call('planningAccess',0,403);
test(getId(),undefined,'non-owner cannot pin');
signed={userId:'site-owner',email:'owner@example.invalid'};
const first=await call('list');
// Even an authenticated owner has no planning endpoints in this distribution.
for(const action of ['planningAccess','planning']){
 const result=await call(action,0,400);
 test(result,{error:'Unknown request.'},'no private endpoint: '+action);
}
test((await get()).planning,undefined,'no public planning');
test(first.planning,undefined,'no planning notes in desk list');
test(first.leads.length,7,'journey count');
test(first.events.length,8,'owner audit');
const lead=first.leads.find(l=>l.id===reference);
await call('update',{...lead,stage:'Contacted',notes:'Internal only',followup:'2030-06-10'});
const next=await call('list');
const edit=next.leads.find(l=>l.id===reference);
test(edit.notes,'Internal only','notes');
test(edit.followup,'2030-06-10','follow-up');
test(edit.stage,'Contacted','status');
await call('update',lead,409);
await call('export');
const cms={kind:'posts',category:'Energy',title:'Market test',body:'safe copy',live:false};
await call('write',cms);
test((await get()).posts,[],'draft private');
const saved=(await call('list')).entries[0];
await call('write',{...saved,live:true});
test((await get()).posts[0].title,'Market test','publication');
await call('write',{...cms,id:articles[0].slug,revised:0,live:true});
test((await get()).posts.some(a=>a.slug===articles[0].slug),true,'bundled article override');
for(const [kind,body] of [['jobs','Job description'],['faqs','Approved answer'],['contact','contact@example.invalid'],['intro','Our introduction']]){
 await call('write',{kind,title:'Heading',body,live:true});
 const visible=(await get())[kind];test(typeof visible==='string'?visible:visible[0].body,body,'published '+kind);
}
test(JSON.stringify(await get()).includes('Internal only'),false,'private notes excluded');
const snapshot=await call('list');
for(const entry of snapshot.entries)await call('deleteEntry',entry);
test(await get(),{posts:[],jobs:[],faqs:[],intro:'',contact:'',mailReady:false,whatsapp:''},'withdrawal');
await call('deleteLead',lead,409);
await call('deleteLead',edit);
test((await call('list')).leads.length,6,'retention deletion');
// Repeat delivery after a simulated response loss. Recovery uses only the
// private session key, and the agency never sees a real address or a message.
const cid={'oai-authenticated-user-id':'test-buyer'};
const secret=crypto.randomUUID();
const flex={...supply,receiptKey:secret,email:"",estimating:true,tonnes:"",sector:"",frequency:"",arrangement:"",city:"",timeframe:"Flexible"};
await call('submit',{...flex,phone:""},400,cid);
await call('submit',{...flex,emailCopy:true},400,cid);
const firstReceipt=await call('submit',flex,201,cid);
const recovered=await call('submit',flex,200,cid);
test(firstReceipt.reference,recovered.reference,"idempotent retry returns the same reference");
test(firstReceipt.details.estimating,true,"estimate accepted");
test(firstReceipt.ack,"off","mail disabled");
test(sent.length,0,"disabled transport never called");
test(JSON.stringify(firstReceipt).includes(secret),false,"receipt key never sent back");
test(db.prepare("SELECT COUNT(*) n FROM enquiries WHERE reference = ?").get(firstReceipt.reference).n,1,"one record after retry");
const savedReceipt=await call("recover",{receiptKey:secret},200,cid);
test(savedReceipt.reference,firstReceipt.reference,"recovered after loss");
const wrongCode=await call("recover",{reference:firstReceipt.reference,receiptKey:crypto.randomUUID()},404,cid);
const wrongRef=await call("recover",{reference:"HY-000000000000",receiptKey:secret},404,cid);
const refOnly=await call("recover",{reference:firstReceipt.reference},404,cid);
test(wrongCode,wrongRef,"failed receipt requests indistinguishable");
test(refOnly,wrongRef,"reference alone cannot disclose data");
const follow={reference:firstReceipt.reference,receiptKey:secret,message:"I can confirm a preferred delivery window."};
await call("followup",follow,200,cid);
await call("followup",follow,200,cid);
await call("followup",{...follow,receiptKey:crypto.randomUUID()},404,cid);
const openMessages=(await call("list")).leads.find(l=>l.id===firstReceipt.reference);
test(openMessages.replies.length,1,"follow-up duplicate suppressed");
test(JSON.stringify(openMessages).includes(secret),false,"secret absent from desk");
test(JSON.stringify(await call("recover",{receiptKey:secret},200,cid)).includes(follow.message),false,"no follow-up transcript in public response");
await call("update",{...openMessages,stage:"Qualified"},400);
await call("update",{...openMessages,stage:"Won",verified:true,sold:"50"},400);
await call("update",{...openMessages,stage:"Won",verified:true,agreement:"TEST-1"},400);
await call("update",{...openMessages,stage:"Lost"},400);
await call("update",{...openMessages,stage:"Qualified",verified:true,reason:"Needs confirmed by phone",loadDate:"2030-01-20"});
const record=async ref=>(await call("list")).leads.find(l=>l.id===ref);
const checked=await record(firstReceipt.reference);
test(checked.seen,1,"acknowledged viewer message");
test(checked.loadDate,"2030-01-20","load date retained");
await call("update",{...checked,stage:"Quoted",reason:"Commercial details supplied"});
const quoted=await record(firstReceipt.reference);
await call("update",{...quoted,stage:"Won",verified:true,agreement:"TEST-2",sold:"15.5",reason:"Terms confirmed"});
const won=await record(firstReceipt.reference);
test(won.events.map(e=>e.stage),["Qualified","Quoted","Won"],"CRM event history");
test(won.events.every(e=>!!e.at&&!!e.reason),true,"date and reason");
test(won.sold,"15.5","agreed quantity preserved");
test(won.agreement,"TEST-2","agreement retained");
await call("deleteLead",won);
await call("recover",{receiptKey:secret},404,cid);

// The injected test mail transport records calls in memory. It has no network.
Object.assign(env,{HYSON_MAIL_ENABLED:"true",HYSON_FROM_EMAIL:"sender@example.invalid",HYSON_ALERT_EMAIL:"team@example.invalid",RESEND_API_KEY:"test-only",HYSON_WHATSAPP_NUMBER:"+12345678900"});
test((await get()).mailReady,true,"mail readiness");
test((await get()).whatsapp,"","unverified number cannot appear");
env.HYSON_WHATSAPP_VERIFIED="true";
test((await get()).whatsapp,"12345678900","verified WhatsApp format");
const opted={...supply,receiptKey:crypto.randomUUID(),emailCopy:true,message:"Email enabled fixture"};
const ack=await call("submit",opted,201,cid);
test(ack.ack,"accepted","acknowledgement delegated");
test(sent.length,2,"one internal and one opted-in confirmation");
test(sent.some(a=>a.text.includes("/admin")&&a.to[0]==="team@example.invalid"),true,"owner receives desk link");
test(sent.some(a=>a.text.includes(opted.receiptKey)),false,"follow-up secret withheld from emails");
await call("submit",opted,200,cid);
test(sent.length,2,"no repeat after duplicate");
await call("submit",{...supply,receiptKey:crypto.randomUUID(),emailCopy:false,message:"No acknowledgement"},201,cid);
test(sent.length,3,"internal only if consent withheld");
rejectMail=true;
const failed=await call("submit",{...opted,receiptKey:crypto.randomUUID(),message:"Simulated failure"},201,cid);
test(failed.ack,"failed","receipt reports failure");
test((await record(failed.reference)).notifications.alert,"failed","mail failure visible in owner desk");
env.HYSON_MAIL_ENABLED="false";

// Published text, sources and asset remain unchanged until the owner publishes.
const source1={title:'Published source',url:'https://test.example/read'};
const testPost={...cms,title:'Original story',body:'Documented.',image:'/driver.webp',sources:[source1],live:true};
await call("write",{...testPost,image:"../file"},400);
await call("write",{...testPost,sources:[{...source1,url:"javascript:alert(1)"}]},400);
await call("write",testPost);
const currentPost=async()=> (await get()).posts[0];
const editPost=async()=> (await call("list")).entries[0];
const published=await currentPost();
test(published.image,"/driver.webp","story image");
test(published.sources[0],source1,"source attribution");
test(!!published.date&&!!published.updated,true,"date and update");
await call("write",{...await editPost(),title:"Not public yet",body:"New text",image:"/port.webp",live:false});
test(await currentPost(),published,"draft cannot replace live content");
const draft=await editPost();
test(draft.title,"Not public yet","editable draft loaded");
test(draft.current.title,published.title,"separate live edition");
await call("discard",draft);
test((await editPost()).isDraft,false,"draft removed");
test(await currentPost(),published,"discard preserves live edition");
await call("write",{...await editPost(),title:"Published update",image:"/road.webp",live:true});
const revised=await editPost();
test(revised.prior.title,published.title,"previous version retained");
test((await currentPost()).date,published.date,"original date retained");
await call("write",{...revised,...revised.prior,live:true});
test((await currentPost()).title,published.title,"rollback published");
test((await currentPost()).image,published.image,"image rollback");
await call("deleteEntry",await editPost());
signed={userId:'different',email:'owner@example.invalid'};
await call('list',0,403);
await call('planning',0,403);
await call('planningAccess',0,403);
await call('deleteLead',lead,403);
test(db.prepare("SELECT COUNT(*) AS n FROM audit WHERE event='Owner identity linked'").get().n,1,'single owner pin');
console.log('Passed',assertions,'checks. '+first.leads.length+' enquiry types. '+snapshot.entries.length+' CMS entries.');

// Check static React markup without a browser, scripts, or any API calls.
const {createElement}=req("react");
const {renderToStaticMarkup}=req("react-dom/server");
const view=ts.transpileModule(fs.readFileSync(new URL('../app/Desk.tsx',import.meta.url),'utf8'),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}
});
const modules={};
const beforeMarkup=assertions;
new Function('exports','require',view.outputText+';Object.assign(exports,{analyse,fromQuery});')(modules,n=>({'./desk.css':{},'./states':{states},'./articles':{articles}}[n]||req(n)));
for (const kind of ["general","media","supply","supplier","logistics","partnership","careers"]) {
  const html=renderToStaticMarkup(createElement(modules.Enquiry,{kind}));
  for(const field of ['name','email','accept','message'])test(html.includes('name="'+field+'"'),true,kind+" "+field);
  if(kind==='supply')for(const field of ['state','city','tonnes','timeframe','frequency','arrangement'])test(html.includes('name="'+field+'"'),true,kind+" "+field);
}
test(renderToStaticMarkup(createElement(modules.Admin)).includes("Enquiries"),false,'admin content withheld until authorisation');
const {analyse,fromQuery}=modules;
const expectedForm={state:"Federal Capital Territory",city:"Abuja",tonnes:"15",frequency:"Weekly",arrangement:"Delivery to site"};
test(fromQuery("?state=FCT&city=Abuja&tonnes=15&frequency=weekly&arrangement=Delivery"),expectedForm,"prefill all selections");
test(fromQuery("?state=Federal+Capital+Territory").state,expectedForm.state,"FCT expanded");
test(fromQuery("?city=Abuja").state,expectedForm.state,"Abuja alias");
test(fromQuery("?state=Rivers&city=Port%20Harcourt").state,"Rivers","other state");
test(fromQuery("?tonnes=-30&frequency=bad&arrangement=invented").tonnes,"","invalid amount");
test(fromQuery("?arrangement=collection").arrangement,"Collection","collection");
const example={...supply,tonnes:"15",stage:"New"};
const rows=[example,{...example,frequency:"Once",stage:"Qualified",verified:true},{...example,stage:"Closed"},
  {...example,kind:"supplier"},{...example,kind:"logistics"},{...example,stage:"Won",verified:true,agreement:"T-1",sold:"5.5"},
  {...example,stage:"Lost"},{...example,stage:"Won",sold:"300"}];
const viewStats=analyse(rows);
test(viewStats.buyers.length,6,"separate provider registers");
test(viewStats.open.length,2,"open buyer records");
test(viewStats.one.length,1,"one-off");
test(viewStats.repeat.length,1,"weekly");
test(viewStats.openT,30,"open one load per enquiry");
test(viewStats.agreedT,5.5,"only verified agreed quantities");
test(viewStats.conversion,"50%","decided verified conversion");
test(viewStats.qualified.length,1,"verified open buyer");
console.log("Passed",assertions-beforeMarkup,"markup, prefill and aggregation checks.");
db.close();
