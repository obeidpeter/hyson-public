import { env } from "cloudflare:workers";
import { z } from "zod";
import { getChatGPTUser } from "../../chatgpt-auth";
import { states } from "../../states";
import { articles } from "../../articles";

export const dynamic = "force-dynamic";

const respond = (data: unknown, status = 200) => Response.json(data, {
  status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
});
const error = (message: string, status = 400) => respond({ error: message }, status);
const unavailable = () => error("The desk is temporarily unavailable. Please try again shortly.", 503);
const changed = () => error("This entry has changed. Refresh the desk before editing it.", 409);
const full = (max: number) => z.string().trim().min(1).max(max);
const field = (max: number) => z.string().trim().max(max).default("");
const mailbox = z.string().trim().email().max(254).toLowerCase();
const keySchema = z.string().uuid();
const image = z.string().regex(/^\/(?:archive|cooking|driver|gas|land|plant|port|road|safety|tanks|team|trade|voyage)\.webp$/);
const sources = z.array(z.object({title:full(150),url:z.string().trim().url().max(800).refine(s=>/^https:\/\//i.test(s))})).max(12);
const date = field(10).refine(d=>!d || (/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)));
function settings(){
  const config=env as unknown as Record<string,string|undefined>;
  const from=config.HYSON_FROM_EMAIL, alert=config.HYSON_ALERT_EMAIL;
  const api=config.RESEND_API_KEY;
  const mailReady=!!(config.HYSON_MAIL_ENABLED==="true" && api && mailbox.safeParse(from).success && mailbox.safeParse(alert).success);
  const number=config.HYSON_WHATSAPP_NUMBER || "";
  const whatsapp=config.HYSON_WHATSAPP_VERIFIED==="true" && /^\+?[1-9]\d{8,14}$/.test(number)?number.replace(/^\+/,""):"";
  return {from,alert,api,mailReady,whatsapp};
}
async function sendMail(to:string|undefined, subject:string, text:string, key:string) {
  const config=settings();
  if (!config.mailReady || !to) return "off";
  try {
    const r=await fetch("https://api.resend.com/emails",{
      method:"POST",redirect:"error",signal:AbortSignal.timeout(5500),
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+config.api,"Idempotency-Key":key},
      body:JSON.stringify({from:config.from,to:[to],subject,text})
    });
    return r.ok ? "accepted":"failed";
  } catch { return "failed"; }
}
async function alertOwner(ref:string,comment=false) {
  const key=comment?ref+"-"+shortId():ref;
  return sendMail(settings().alert,"Hyson desk • "+(comment?"New follow-up":"New enquiry"),
    "Reference "+ref+" needs review. Sign in to the Hyson website and open the desk at /admin.",
    "desk-"+key);
}
const enquiry = z.object({
  kind: z.enum(["supply", "supplier", "logistics", "partnership", "careers", "general", "media"]),
  name: full(120), email: z.union([mailbox,z.literal("")]).default(""),
  receiptKey:keySchema.optional(), emailCopy:z.boolean().default(false), estimating:z.boolean().default(false),
  phone: z.string().trim().max(32).refine(s => !s || (/^\+?[0-9\s().-]+$/.test(s) && /^\d{7,15}$/.test(s.replace(/\D/g, "")))).default(""),
  state: field(50).refine(s => !s || states.includes(s)),
  city: field(100), company: field(140), sector: field(100), message: field(1800),
  frequency: field(50), arrangement: field(60), timeframe: field(120),
  tonnes: z.string().trim().max(10).default(""),
  accept: z.literal(true), website: z.literal("").optional()
}).superRefine((v, ctx) => {
  const requireFields = (fields: (keyof typeof v)[]) => fields.forEach(f => {
    if (!v[f]) ctx.addIssue({code: "custom", path: [f], message: "This field is required."});
  });
  if (!v.phone || v.emailCopy) requireFields(["email"]);
  if (v.kind !== "supply") requireFields(["message"]);
  if (["supply","supplier","logistics","partnership"].includes(v.kind)) requireFields(["company"]);
  if (v.kind === "careers") requireFields(["sector"]);
  if (v.kind === "supply") {
    requireFields(["state","timeframe"]);
    if (!v.estimating && (!/^\d{1,6}(?:\.\d{1,3})?$/.test(v.tonnes) || Number(v.tonnes) <= 0))
      ctx.addIssue({code:"custom",path:["tonnes"],message:"Enter a positive amount up to three decimal places."});
  }
});
const contentSchema = z.object({
  id: z.string().refine(s => /^(?:entry-[a-f0-9]{12}|contact|intro)$/.test(s) || articles.some(a=>a.slug===s)).optional(),
  revised: z.number().int().optional(), image:image.optional(), sources:sources.optional(),
  kind: z.enum(["posts","jobs","faqs","contact","intro"]),
  title: field(180), body: full(12000), category: field(50), live: z.boolean()
}).refine(i => {
  if (i.kind === "contact") return mailbox.safeParse(i.body).success;
  if (i.kind === "intro") return i.body.length <= 1100;
  return i.title.length > 0 && (i.kind !== "posts" || i.category.length > 0);
});
type Media={image?:string;sources?:{title:string;url:string}[]};
type Story = {media:string;version:number;prior:string;draft:string;published:number;id:string; kind:string; title:string; body:string; category:string; live:number; revised:number};
function storySummary(row:Story) {
  const fallback=articles.find(a=>a.slug===row.id);
  const {image,sources}=JSON.parse(row.media) as Media;
  return {title:row.title,category:row.category,body:row.body,
    ...(row.kind==="posts"?{image:image||fallback?.image||"/trade.webp",sources:sources??fallback?.sources??[]}:{}),
    date:fallback?.date||new Date(row.published||row.revised).toISOString().slice(0,10),
    updated:new Date(row.revised).toISOString().slice(0,10)};
}
function storyForEditor(row:Story) {
  const published=storySummary(row);
  return {id:row.id,kind:row.kind,live:row.live,revised:row.version||row.revised,
    ...published,...(row.draft?JSON.parse(row.draft):{}),isDraft:!!row.draft||!row.live,
    current:row.live?published:null,prior:row.prior?JSON.parse(row.prior):null};
}
const revision = z.object({id:full(55), revised:z.number().int()});
const modify = revision.extend({
  stage: z.enum(["New","Reviewing","Contacted","Awaiting reply","Qualified","Quoted","Won","Lost","Closed"]),
  loadDate:date,nextAction:field(180),reason:field(220),verified:z.boolean().default(false),agreement:field(160),
  sold:field(10).refine(v=>!v||(/^\d{1,6}(?:\.\d{1,3})?$/.test(v)&&Number(v)>0)),
  notes: field(4000), followup:z.string().refine(s=>!s || (/^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s))))
});
const digest = async (s:string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), i => i.toString(16).padStart(2,"0")).join("");
const shortId = () => crypto.randomUUID().replaceAll("-","").slice(0,12);
const audit = (db:D1Database, event:string, subject:string, actor:string) =>
  db.prepare("INSERT INTO audit (created,event,subject,actor) SELECT ?,?,?,? WHERE changes() > 0").bind(Date.now(),event,subject,actor);

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("public") !== "1") return error("This endpoint provides published material only.",403);
  try {
    const db = env.DB;
    if (!db) return unavailable();
    const {mailReady,whatsapp}=settings();
    const {results} = await db.prepare("SELECT * FROM content WHERE live = 1 ORDER BY revised DESC").all<Story>();
    const group = (kind: string) => results.filter(i => i.kind === kind);
    const briefs = (kind:string) => group(kind).map(({title,body})=>({title,body}));
    return respond({
      posts: group("posts").map(i=>({slug:i.id,...storySummary(i)})),mailReady,whatsapp,
      jobs: briefs("jobs"), faqs: briefs("faqs"), contact:group("contact")[0]?.body || "", intro:group("intro")[0]?.body || ""
    });
  } catch { return unavailable(); }
}

const limited = async(req:Request,db:D1Database,channel:string,fallback:string) => {
  const principal = req.headers.get("oai-authenticated-user-id") || req.headers.get("cf-connecting-ip") || fallback;
  const key = await digest(channel + "/" + principal);
  const now=Date.now();
  const attempts=await db.prepare(`INSERT INTO intake (principal,reset,attempts) VALUES (?,?,1)
    ON CONFLICT(principal) DO UPDATE SET attempts=CASE WHEN reset <= ? THEN 1 ELSE attempts+1 END,
    reset=CASE WHEN reset <= ? THEN excluded.reset ELSE reset END RETURNING attempts`).bind(key,now+10*60000,now,now).first<number>("attempts");
  return !attempts || attempts > 15;
};
const waitForRetry=()=>error("Too many requests. Please try again in ten minutes.",429);
const receiptMiss=()=>error("No matching receipt. Check the reference and private code, or use general enquiries.",404);
type RecordRow={reference:string;created:number;revised:number;notifications:string;payload:string;receipt:string;replies:string;signature:string};
async function findReceipt(db:D1Database,key:string) {
  const {results}=await db.prepare("SELECT reference,created,revised,notifications,payload,replies,signature FROM enquiries WHERE receipt=? AND receipt<>'' LIMIT 1").bind(key).all<RecordRow>();
  return results[0];
}
function receiptResponse(r:RecordRow,status=200) {
  return respond({reference:r.reference,recorded:r.created,details:JSON.parse(r.payload),ack:JSON.parse(r.notifications).ack||"off"},status);
}
async function followup(req:Request,data:unknown,db:D1Database,mode:string) {
  const v=z.object({receiptKey:keySchema,reference:field(40),message:field(1200)}).safeParse(data);
  if(!v.success)return receiptMiss();
  if(await limited(req,db,"receipt","anonymous"))return waitForRetry();
  const key=await digest(v.data.receiptKey);
  const row=await findReceipt(db,key);
  if(!row || (mode==="followup"||v.data.reference) && row.reference!==v.data.reference.toUpperCase())return receiptMiss();
  if(mode==="recover")return receiptResponse(row);
  if(!v.data.message)return error("Write a short follow-up before sending.");
  const messages=JSON.parse(row.replies) as {created:number;message:string}[];
  if(messages.at(-1)?.message===v.data.message)return respond({ok:true});
  if(messages.length>=20)return error("For more help, contact the team and include your reference.");
  const now=Math.max(Date.now(),row.revised+1);
  const [res]=await db.batch([
    db.prepare("UPDATE enquiries SET replies=?, revised=? WHERE reference=? AND revised=? AND receipt=?")
      .bind(JSON.stringify([...messages,{created:now,message:v.data.message}]),now,row.reference,row.revised,key),
    audit(db,"Follow-up received",row.reference,"Visitor")
  ]);
  if(!res.meta.changes)return error("Please send your follow-up again.",409);
  await alertOwner(row.reference,true);
  return respond({ok:true});
}
async function intake(req:Request, data:unknown, db:D1Database) {
  const result = enquiry.safeParse(data);
  if (!result.success) {
    const f = result.error.issues[0]?.path[0];
    if(f==="phone")return error("Check your telephone number. Use 7 to 15 digits.");
    if(f==="email")return error("Check your reply address or add a phone number.");
    return error("Check your entries and consent before sending.");
  }
  const {receiptKey,...v}=result.data;
  const now=Date.now();
  if(await limited(req,db,"intake",v.email||v.phone))return waitForRetry();
  if(v.kind!=="supply") { v.tonnes=v.arrangement=v.frequency=v.timeframe="";v.estimating=false; }
  if(v.estimating)v.tonnes="";
  const kg=Math.round(Number(v.tonnes)*1000);
  const ref="HY-"+shortId().toUpperCase();
  const payload=JSON.stringify(v),signature=await digest(payload.toLowerCase());
  const key=receiptKey?await digest(receiptKey):"";
  const [insert]=await db.batch([
    db.prepare(`INSERT INTO enquiries(reference,kind,state,tonnes_kg,created,revised,stage,followup,notes,payload,signature,consent_version,receipt)
      SELECT ?,?,?,?,?,?,'New','','',?,?,'enquiry-2',? WHERE NOT EXISTS (SELECT 1 FROM enquiries
       WHERE (signature=? AND created>?) OR (receipt<>'' AND receipt=?))`)
      .bind(ref,v.kind,v.state,kg,now,now,payload,signature,key,signature,now-15*60000,key),
    audit(db,"Enquiry received",ref,"Visitor"),
    db.prepare("DELETE FROM intake WHERE reset < ?").bind(now)
  ]);
  if(!insert.meta.changes){
    const match=key?await findReceipt(db,key):null;
    if(match&&match.signature===signature)return receiptResponse(match);
    return error("This request may already be recorded. Use your saved receipt to follow up.",409);
  }
  const [alert,ack]=await Promise.all([
    alertOwner(ref),
    v.emailCopy?sendMail(v.email,"Hyson enquiry received","Your reference is "+ref+". Keep your receipt for follow-up. This confirms receipt only. It does not guarantee supply or a price.","receipt-"+ref):"off"
  ]);
  await db.prepare("UPDATE enquiries SET notifications=? WHERE reference=?").bind(JSON.stringify({alert,ack}),ref).run();
  return respond({reference:ref,recorded:now,details:v,ack},201);
}

async function authorise(req:Request,db:D1Database) {
  // Bind the verified owner to the stable, site-specific identity. Email alone
  // cannot grant another user access once the owner has signed in.
  const url = new URL(req.url);
  const local = process.env.NODE_ENV === "development" && ["127.0.0.1","localhost","[::1]"].includes(url.hostname);
  const user = local ? {userId:"local",email:"local"} : await getChatGPTUser();
  if (!user) return error("Sign in to the site owner account to open this desk.",401);
  const owner = local ? "local" : (env as unknown as {HYSON_OWNER_EMAIL?:string}).HYSON_OWNER_EMAIL?.trim().toLowerCase();
  if (!owner || user.email.trim().toLowerCase() !== owner) return error("Only the authorised owner can access this desk.",403);
  const id = await digest(user.userId);
  const [, , row] = await db.batch([
    db.prepare("INSERT OR IGNORE INTO operators(role,identity,created) VALUES ('owner',?,?)").bind(id,Date.now()),
    audit(db,"Owner identity linked","Desk","Owner"),
    db.prepare("SELECT role FROM operators WHERE identity=? AND role='owner'").bind(id)
  ]);
  if (!row.results.length) return error("The signed-in identity is not the registered owner.",403);
  return null;
}

export async function POST(req: Request) {
  const source = req.headers.get("sec-fetch-site");
  const origin = req.headers.get("origin");
  if (req.headers.get("x-hyson") !== "desk" || (source && source !== "same-origin") ||
      (!source && origin !== new URL(req.url).origin) ||
      !/^application\/json(?:;|$)/i.test(req.headers.get("content-type") || "")) return error("This request must come from the Hyson site.",403);
  if (Number(req.headers.get("content-length")||0) > 54000) return error("Please shorten this entry.",413);
  const raw = await req.text();
  if (raw.length > 54000) return error("Please shorten this entry.",413);
  const request = z.object({action:full(30),data:z.unknown()}).safeParse((()=>{try{return JSON.parse(raw)}catch{return null}})());
  if (!request.success) return error("Please check the form and try again.");
  const {action, data} = request.data;
  try {
    const db = env.DB;
    if (!db) return unavailable();
    if (action === "submit") return await intake(req,data,db);
    if (action==="followup"||action==="recover")return await followup(req,data,db,action);
    const denied = await authorise(req,db);
    if (denied) return denied;
    if (action === "list") {
      const offset = z.number().int().nonnegative().default(0).parse(data);
      const records = db.prepare("SELECT reference id, kind, created, revised, payload, stage, notes, followup, workflow, replies, notifications FROM enquiries ORDER BY created DESC,reference LIMIT 151 OFFSET ?").bind(offset);
      const rows = (await records.all<{payload:string;workflow:string;replies:string;notifications:string}>()).results;
      const leads = rows.slice(0,150).map(({payload,workflow,replies,notifications,...record})=>({...record,...JSON.parse(payload),...JSON.parse(workflow),replies:JSON.parse(replies),notifications:JSON.parse(notifications)}));
      if (offset) return respond({leads,more:rows.length>150});
      const [entries,events] = await db.batch([
        db.prepare("SELECT * FROM content ORDER BY revised DESC"),
        db.prepare("SELECT created,event,subject,actor FROM audit ORDER BY id DESC LIMIT 60")
      ]);
      return respond({leads,more:rows.length>150,entries:(entries.results as unknown as Story[]).map(storyForEditor),events:events.results,mailReady:settings().mailReady});
    }
    const now = Date.now();
    if(action==="export") {
      await db.prepare("INSERT INTO audit(created,event,subject,actor) VALUES (?,'CSV export requested','Desk','Owner')").bind(now).run();
      return respond({ok:true});
    }
    if(action === "update") {
      const v=modify.parse(data);
      const row=(await db.prepare("SELECT kind,workflow,replies,stage FROM enquiries WHERE reference=? AND revised=?").bind(v.id,v.revised)
        .all<{kind:string;workflow:string;replies:string;stage:string}>()).results[0];
      if(!row)return changed();
      if(v.stage==="Won" && (!v.verified || !v.agreement || row.kind==="supply" && !v.sold))
        return error("Verify the agreement, record its reference and enter the contracted LPG tonnage before marking this won.");
      if(v.stage==="Qualified"&&!v.verified)return error("Verify customer interest before marking this qualified.");
      if(v.stage==="Lost"&&!v.reason)return error("Record a reason for the lost enquiry.");
      const saved=JSON.parse(row.workflow);
      const revised=Math.max(now,v.revised+1);
      const {id,revised:_,stage,notes,followup,...info}=v;
      const events=saved.events||[];
      if(stage!==row.stage) events.push({stage,at:revised,reason:info.reason});
      const workflow=JSON.stringify({...info,seen:JSON.parse(row.replies).length,events:events.slice(-100)});
      const [write]=await db.batch([
        db.prepare("UPDATE enquiries SET revised=?,stage=?,notes=?,followup=?,workflow=? WHERE reference=? AND revised=?").bind(revised,stage,notes,followup,workflow,id,v.revised),
        audit(db,"Updated · "+stage,id,"Owner")
      ]);
      return write.meta.changes ? respond({ok:true}) : changed();
    }
    if(action === "deleteLead" || action === "deleteEntry") {
      const v = revision.parse(data);
      const lead = action === "deleteLead";
      const [write] = await db.batch([
        db.prepare(lead ? "DELETE FROM enquiries WHERE reference=? AND revised=?" : "DELETE FROM content WHERE id=? AND COALESCE(NULLIF(version,0),revised)=?").bind(v.id,v.revised),
        audit(db,lead?"Deleted enquiry":"Deleted content",v.id,"Owner")
      ]);
      return write.meta.changes ? respond({ok:true}) : changed();
    }
    if(action==="discard"){
      const v=revision.parse(data);
      const [write]=await db.batch([
        db.prepare("UPDATE content SET draft='',version=? WHERE id=? AND version=? AND live=1").bind(Math.max(now,v.revised+1),v.id,v.revised),
        audit(db,"Draft discarded",v.id,"Owner")
      ]);
      return write.meta.changes ? respond({ok:true}) : changed();
    }
    if(action === "write") {
      const v=contentSchema.parse(data);
      const id=v.id || (["contact","intro"].includes(v.kind)?v.kind:"entry-"+shortId());
      const original=articles.find(a=>a.slug===id);
      if((["contact","intro"].includes(v.kind) && id!==v.kind) || original && v.kind!=="posts")return error("Invalid section.");
      const old=(await db.prepare("SELECT * FROM content WHERE id=?").bind(id).all<Story>()).results[0];
      if(old && (old.kind!==v.kind || (old.version||old.revised)!==v.revised))return changed();
      if(!old && v.id && !original)return changed();
      const version=Math.max(now,(old?.version||old?.revised||0)+1);
      const media=JSON.stringify({image:v.image,sources:v.sources});
      const fields={title:v.title,body:v.body,category:v.category,image:v.image,sources:v.sources};
      const draft=v.live?"":JSON.stringify(fields);
      const prior=v.live && old?.live ? JSON.stringify(storySummary(old)) : old?.prior||"";
      const published=old?.published || (old?.live?old.revised:v.live?now:0);
      const clause=" WHERE id=? AND COALESCE(NULLIF(version,0),revised)=?";
      const writeContent = !old
        ? db.prepare("INSERT OR IGNORE INTO content(id,kind,title,body,category,live,revised,media,draft,prior,published,version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)")
          .bind(id,v.kind,v.title,v.body,v.category,+v.live,now,media,draft,prior,published,version)
        : v.live ? db.prepare("UPDATE content SET title=?,body=?,category=?,live=1,revised=?,media=?,draft='',prior=?,published=?,version=?"+clause)
          .bind(v.title,v.body,v.category,now,media,prior,published,version,id,v.revised!)
        : db.prepare("UPDATE content SET draft=?,version=?"+clause).bind(draft,version,id,v.revised!);
      const [write]=await db.batch([writeContent,audit(db,(v.live?"Published · ":"Saved draft · ")+v.kind,id,"Owner")]);
      return write.meta.changes ? respond({ok:true}) : changed();
    }
    return error("Unknown request.");
  } catch(e) { return e instanceof z.ZodError?error("Please check the required information."):unavailable(); }
}
