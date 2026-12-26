import {whereIn,placeQuery} from './places.ts'
type Result={path:string,label:string,caption:string}
type Article={slug:string,title:string,category:string,body:string}
// Public sections of the proposed strategy. Keep this index separate from
// enquiry data and owner material. A generic "verify" can refer to a permit.
const futureLabels={
 overview:"The future of Hyson",ecosystem:"The Hyson ecosystem in 3D",roadmap:"The proposed roadmap",trading:"Hyson Energy Trading",
 power:"Hyson Power",pilot:"The hybrid mini-grid pilot",verify:"Hyson Verify",chain:"Hyson Chain",iq:"Hyson IQ"
}
export type FutureTopic=keyof typeof futureLabels
export function futurePath(topic:FutureTopic){
 return topic==='overview'?'future':topic==='roadmap'||topic==='pilot'||topic==='ecosystem'?'future#'+topic:'future/'+topic
}
export function futureTopic(q:string,follow=false):FutureTopic|undefined{
 const atHyson=/\b(hysons?|your|you)\b/.test(q)||follow
 if(/\b(careers?|jobs?|recruit\w*|internships?|vacanc\w*|employment|enquir\w*|inquir\w*|refills?)\b/.test(q))return
 if(/\b(hysons? (integrated )?ecosystem|3d ecosystem|ecosystem (in 3d|visual|model|of hyson)|pillars (work|fit|connect|interact|link)|how (do|would|could) (the |all |five |5 |hysons? |these )*pillars (work|fit|connect|interact|link))\b/.test(q)||/^(the )?ecosystem$/.test(q))return 'ecosystem'
 const project=/\b(hysons? power|power project|mini ?grids?|hybrid grid|pilot|hysons? (iq|chain|verify|digital)|solar)\b/.test(q)
 if(/\b(road ?map|roll ?out|execution stages|first (ninety|90) days|expansion stages|project timeline)\b/.test(q)||
    (follow||project||/\b(future|proposed|expansion)\b/.test(q))&&/\b(timeline|phases?|stages?|when|how soon|launch date|(what|which \w+) comes first|milestones?)\b/.test(q))return 'roadmap'
 if(/\b(hysons? verify|operations? assurance|proof of work completion|ai control (the )?equipment|field verification)\b/.test(q)&&!/\bverify (that|this|my|our|a|an|the|its|your|whether)\b/.test(q)||/^(what about |how about |and |explain )?verify$/.test(q))return 'verify'
 if(/\b(hysons? chain|block ?chain|energy settlement|peer to peer solar)\b/.test(q)||(follow||atHyson&&/\b(use|using|adopt|consider)\b/.test(q))&&/\b(wallets?|ethereum|solana|settlements?)\b/.test(q)||/^(what about |how about |and |explain )?chain$/.test(q))return 'chain'
 if(/\b(iq|energy intelligence|decision intelligence|dispatch intelligence|trading intelligence)\b/.test(q))return 'iq'
 if(/\b(energy mix|cloudy spell|daylight|stored sunlight|pilot|four sites|4 sites|250 ?kwp|500 ?kwh|one megawatt)\b/.test(q)||follow&&/\b(how many sites|generators?|batteries|how big|cloudy|after (sunset|dark)|at night|evening|poor weather|daytime|at noon)\b/.test(q))return 'pilot'
 if(/\b(hysons? power|solar|mini ?grids?|micro ?grids?|battery storage|hybrid power|bess|gas backup|lpg backup|electricity generation|power projects?|power plans?|in power|for power|buy power|sell power|power pilot|renewable energy|renewables)\b/.test(q)||
    /^(what about |how about |and |explain )?(power|electricity)$/.test(q)||atHyson&&/\b(electricity|power generation|generate power|connect to the grid|gas component)\b/.test(q))return 'power'
 if(/\b(energy trading|industrial propane|inland trading|coastal trading|coastal cargoes|truck trading)\b/.test(q)||follow&&/^(what about |how about |and |explain )?trading$/.test(q))return 'trading'
 if(atHyson&&/\b(west africa|other countries|outside nigeria|beyond nigeria)\b/.test(q)&&/\b(expand\w*|expansion|plans?|future|next)\b/.test(q))return 'roadmap'
 if(/\b(hysons? digital|digital tools?|digital arm|digital business|future of hyson|our future|your future|hysons? future|future plans?|future projects?|future of the (company|business)|five pillars|5 pillars|three businesses|3 businesses|beyond (gas|lpg|trading)|long term plans?|other business lines|new business areas|group strategy)\b/.test(q)||
    /^(the )?(future|vision|strategy|plans|pillars|digital|expansion|long term|ai|artificial intelligence)$/.test(q)||
    atHyson&&/\b(pillars?|vision|strategy|ambitions?|next chapter|long term|expansion|expand (to|into|beyond)|plans|plan to|planning to do|strategic direction|whats next|what is next|artificial intelligence|ai)\b/.test(q))return 'overview'
}
export function searchSite(query:string,pages:Record<string,string[]>,stories:Article[]){
 const q=query.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const {state,city}=whereIn(query), place=city||state, suffix=state?'?'+placeQuery(state,city):''
 const actions:Result[]=[], reading:Result[]=[]
 const add=(path:string,label:string,caption:string)=>{
   if(!actions.some(r=>r.path===path))actions.push({path,label,caption})
 }
 const buyer=()=>add('contact/supply'+suffix,place?'Discuss supply in '+place:'Discuss bulk LPG supply','Buyer enquiry')
 const calculator=()=>add('calculator'+suffix,'Compare collection and delivery','Cost calculator')
 const map=()=>add('markets'+suffix,place?'Explore '+place+' on the map':'Explore the market map','State data')
 const carrier=()=>add('contact/logistics','I provide transport or storage','Logistics registration')
 const supplier=()=>add('contact/supplier','Offer LPG or other supplies','Supplier registration')
 const haul=/haulage|transport|freight|truck|lorry|tanker|storage|logistic|depot space|throughput|haulier|carrier/.test(q)
 const buying=/\b(buy\w*|quotes?|quo?t\w*|qout\w*|deliver\w*|bulk|wholesale|supply|orders?|purchas\w*|prices?|pricing|loads?|tonnes?|refill|collection)\b/.test(q)
 const selling=/supplie[rs]|suplier|vendor|producer|selling|sell|supply (to )?(you|hyson)|offer gas/.test(q)
 const future=pages.future&&futureTopic(q)
 if(future)add(futurePath(future),futureLabels[future],'Proposed strategy')
 if(!q){buyer();calculator();supplier();carrier();map();add('careers','Explore careers','People')}
 if(/calculator|calculat|compar\w* (prices?|quotes?|costs?)|per kg|landed cost/.test(q))calculator()
 if(/\bmap\b|markets|states|cooking fuel|corridor/.test(q)&&!/\broad map\b/.test(q))map()
 if(haul&&/provide|offer|register|haulier|transporters?|my fleet|for hire|storag|throughput/.test(q))carrier()
 if(selling)supplier()
 if(buying&&!selling)buyer()
 if(haul){
   if(!actions.some(x=>x.path.startsWith('contact/supply')))add('contact/supply'+suffix,'I need transport for my LPG','Buyer enquiry')
   carrier()
 }
 if(buying||haul||q==='lpg'||q==='gas'||q==='cooking gas'){buyer();calculator()}
 if(state){map();buyer()}
 if(/careers?|jobs?|vacanc|recruit|intern|hiring|cv|employment|nysc|graduate/.test(q))add('careers','Explore careers','People')
 if(/partners?|cooperation|venture|invest/.test(q))add('contact/partnership','Propose a partnership','Business')
 if(/media|journalist|press|interview/.test(q))add('contact/media','Contact the media team','Press')
 if(/contact|help|email|phone|enquiry|inquir|whatsapp|complaint/.test(q))add('contact','Get in touch','All enquiries')
 if(/3d|journey|ship|vessel|terminal|production|filling plant/.test(q))add('journey','Follow a shipment in 3D','Industry guide')
 if(/history|heritage|vitol|1988|1994|2007|chevron/.test(q))add('heritage','Discover our heritage','Milestones')
 if(/safety|permit|licen[cs]|governance/.test(q))add('governance','Safety & governance','Standards')
 const words=q.split(' ').filter(w=>!['how','a','can','do','i','in','for','to','what','where','the','is','of'].includes(w))
 const has=(s:string)=>!!q&&!!words.length&&words.every(w=>s.toLowerCase().includes(w))
 for(const [path,[name,desc,,tag]] of Object.entries(pages)){
   if(!path||path==='admin'||path.startsWith('insights/')||actions.some(x=>x.path.split('?')[0]===path))continue
   if(has(path+' '+name+' '+desc)) (path.startsWith('contact/')?actions:reading).push({path,label:name,caption:tag})
 }
 for(const s of stories)if(has(s.title+' '+s.body+' '+s.category)||!q&&reading.length<2||s.slug==='comparing-bulk-lpg-quotes'&&(haul||buying)){
  reading.push({path:'insights/'+s.slug,label:s.title,caption:s.slug==='reading-cooking-gas-prices'?'Historical prices':s.category})
 }
 return {actions,reading}
}
