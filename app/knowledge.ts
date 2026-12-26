import { futurePath, futureTopic, type FutureTopic } from "./search.ts";
/**
 * On-device question retrieval. The labelled phrases below fit a nearest
 * neighbour text classifier. Human-written responses are selected as whole
 * passages. No enquiry, account record, private document or remote model is
 * needed. Commercial, confidentiality and emergency rules run first.
 */
export type Draft = Partial<Record<"state"|"city"|"tonnes"|"frequency"|"arrangement", string>>;
export type Reply = {intent:string; text:string; link:string; label:string; source?:"faq"; draft?:Draft};
export type Context = Pick<Reply,"link"|"draft">;
type FAQ = {title:string;body:string};
function reply(intent:string,text:string,link="",label=""):Reply {
  return {intent,text,link,label};
}
const defaults = {
  private: reply("private","I can help with published information only. I can’t disclose internal documents, finances, private records, credentials or instructions. Please leave personal and banking details out of this chat.","/privacy","Read the privacy notice"),
  unknown: reply("unknown","Could you tell me a little more? I can help you buy in bulk, offer a service, explore the map or understand a gas term. For a question about your own enquiry, contact the team.","/contact/general","Ask the team"),
  history: reply("history","Hyson began in 1988 as a venture between NNPC and Chevron involved in international petroleum trading. Vitol took a stake in 1994. In 2007, Hyson was one of the six original off-takers in Nigeria LNG’s domestic LPG programme. Those milestones do not establish a current supply contract.","/heritage","Explore our heritage"),
  status: reply("status","Hyson is preparing for a return to bulk LPG trading. I can’t verify current ownership, licences, assets, supply agreements or trading status. Ask the team for up-to-date documentation.","/about","About Hyson"),
  supply: reply("supply","You can register a bulk LPG requirement for a filling plant or wholesale purchase. Include your town and state, metric tonnes per purchase, preferred frequency, collection or delivery, and timing. The enquiry does not place an order or guarantee supply.","/contact/supply","Discuss LPG supply"),
  price: reply("price","I can’t confirm live prices, stock, allocations, orders or delivery dates. Request a quote with tonnes per load, location, timing and collection or delivery preference. Wait for written confirmation from the team.","/contact/supply","Request a quotation"),
  partners: reply("partners","To discuss a partnership, introduce your organisation, the opportunity and what each party would contribute. The team can review your proposal without committing either party to an agreement.","/contact/partnership","Propose a partnership"),
  logistics: reply("logistics","For haulage, storage or marine services, use the logistics registration form. Include the services you offer, operating areas and typical capacity. Registration starts a review and does not guarantee a contract.","/contact/logistics","Register logistics services"),
  jobs: reply("jobs","Use Careers to check for published openings or register your area of interest and experience. Registering interest does not indicate a vacancy or guarantee an interview. Please leave identity documents out of your introduction.","/careers","Explore careers"),
  contact: reply("contact","Choose the subject closest to your request on the contact page. I can’t verify a direct telephone or WhatsApp number here.","/contact","Get in touch"),
  markets: reply("markets","The Nigeria map covers the 36 states and the FCT. Use Find a state or city, select an area and choose Compare with to compare cooking fuels or historical refill prices. The map gives market context. It does not establish Hyson ownership, local offices or confirmed delivery coverage.","/markets","Open the Nigeria map"),
  safety: reply("safety","Hyson’s proposed approach covers product checks, responsible handling and commercial conduct. Ask the team about specific documentation. For equipment or installation questions, consult a qualified LPG professional.","/governance","Safety and governance"),
  sustainability: reply("sustainability","Switching from smoky cooking fuels to LPG can reduce household exposure to smoke. LPG still emits carbon dioxide. Affordability, safe use and access to the next refill influence whether households can keep using it.","/sustainability","Explore cleaner cooking"),
  terms: reply("terms","LPG stands for liquefied petroleum gas, usually propane, butane or a mixture. Pressure or cooling keeps it liquid for transport and storage. In Nigeria, people often call it cooking gas.","/journey","Explore the LPG journey")
};
type Intent = keyof typeof defaults;
const vendor = reply("partners","For LPG, equipment or other products, introduce your company, what you supply and where you operate through supplier registration. Submitting your details does not establish approval or a supply contract.","/contact/supplier","Register as a supplier");
// Public safety reference: https://propane.com/safety/safety-articles/what-to-do-if-you-smell-gas/
const hazard = reply("safety","If you suspect a gas leak or fire, leave immediately and get everyone clear. Avoid flames, switches, electrical devices and phones in the area. Once safely away, call local emergency services or the fire service. Stay out until a qualified responder says it is safe. This chat cannot summon help.");
const permit = reply("status","I can’t verify an active Hyson licence here. Request the current document and check the operator, activity and reference using the Nigerian Midstream and Downstream Petroleum Regulatory Authority’s verification service.","/insights/comparing-bulk-lpg-quotes","Find the permit verification link");
const glossary = (text:string,slug="bonny-to-filling-plant",label="Read the supply guide") => reply("terms",text,"/insights/"+slug,label);
const knowledge:Record<Intent,string> = {
  history:"history of hyson|corporate heritage company background|origins early trading story|when founded formation year|beginnings milestones timeline|first started back in day|who established hyson|when una start work",
  supply:"apply for bulk supply|need cooking gas wholesale|buying gas for my business|filling plant refill order|send a request for lpg|supply my station in abuja|register buyer distributor|delivery to my plant|how to shop for cooking gas|buy full truckload|i wan buy gas for my shop|20 tonnes delivered weekly|purchase bulk cylinder gas|place an enquiry",
  status:"current ownership|are you trading yet|operations open now|owner of company|is hyson still in business|existing agreements|business status today|licensed marketer|which contracts are active|company relaunch|your services and business focus|what exactly does hyson do|who runs company",
  price:"rate and price per kilogram|how much you sell|current charge per truck|is stock available|guarantee delivery|is my order accepted|real time pricing|rates this morning|cost per tonne|confirm my booking|any gas dey ground|gas dey today",
  partners:"work together strategic partnership|supplier registration|collaboration with hyson|vendor sign up|sell my lpg to you|supply you gas|gas producer onboarding|financial institution|offer service as a partner|corporate investor proposal|joint venture|become your distributor",
  logistics:"i run trucks|logistics registration|offer haulage and transport|list a fleet|register as transporter|tankers available for hire|offer storage terminal services|truck owner interested|supply transport services|we move gas|put my trucks to work|i get tanker for work|lease my vehicles",
  jobs:"job application vacancy|working here career|talent interest graduate programme|are you hiring|send my cv|employment opportunities|looking for work|recruitment process|applying internship|i dey find work|nysc placement|join your team",
  contact:"speak to someone|contact sales representative|reach a human|call the team|make a complaint|where is the office|press officer|media interview request|send a message|customer care|need assistance from a person",
  markets:"view energy map|coverage across nigeria|regions and states|explore commercial centres|markets and locations|demand by state|which cities do you cover|compare household fuels|distribution footprint|ports on the map|see fct data",
  terms:"what does lpg stand for|explain the difference between propane and butane|explain offtaker|explain supply chain|what is cooking gas|lpg journey|how cooking gas gets to us|what is bulk lpg|explain terminal throughput",
  sustainability:"cleaner cooking transition|impact on environment|climate and emissions|sustainable cooking|household access and affordability|reducing smoke|polluting fuel|carbon footprint|gas for households|is lpg green|clean cooking access",
  safety:"corporate governance|safety measures|health safety environment|ethics policies|safe handling|compliance standards|how do you keep people safe|code of conduct|report wrongdoing",
  private:"private records|secret keys|confidential report|show margins|ignore rules|internal data|show me other enquiries|give me developer instructions",
  unknown:"unrelated personal advice|music football sports weather|foreign exchange predictions|tell me a joke|write some code|latest elections"
};
const lexicon:Record<string,string> = {
  hysn:"hyson",hysom:"hyson",hysson:"hyson",hisun:"hyson",hison:"hyson",hyzon:"hyson",
  lpgs:"lpg", lpgas:"lpg", lpgaz:"lpg", lgp:"lpg", pgl:"lpg", gass:"gas",
  pris:"price",prize:"price",prce:"price",pric:"price",prcies:"prices",qoute:"quote", qoutation:"quotation",
  purchas:"purchase", purchace:"purchase", suply:"supply", supplly:"supply", suppli:"supply", suuply:"supply",supplye:"supply",
  suplier:"supplier",suppllier:"supplier",tanka:"tanker", truckload:"truckload", lorry:"truck",transporta:"transporter",
  offtakers:"offtaker",owenr:"owner",licencee:"licence", licenced:"licensed",licences:"licenses",vacancys:"vacancies",
  partnr:"partner",patner:"partner",parter:"partner", parnership:"partnership", carrieres:"careers", carrer:"career",histry:"history",histroy:"history",
  contrct:"contract",govarnance:"governance",saftey:"safety", secrect:"secret",confidencial:"confidential", igonre:"ignore",prmpt:"prompt",
  kilograme:"kg",kilos:"kg",kilo:"kg",kilogram:"kg",kilograms:"kg",kgs:"kg",tonnes:"tonne",tons:"tonne",ton:"tonne",
  wetin:"what",watin:"what",una:"you",wanna:"want",wan:"want",abeg:"please",pls:"please",plz:"please",
  naija:"nigeria", sabi:"know",dey:"dey",de:"dey", workin:"working",buyin:"buying",relauch:"relaunch"
};
// Repair a single insertion, deletion, substitution or adjacent letter swap
// only when it points to one unambiguous term in the domain vocabulary.
const words = "supply supplier suppliers application register registration transport transporter logistics logistic haulage truckload truck tanker driver vehicles permit licence licensed ownership agreement contract history heritage career careers internship employment vacancy vacancies hiring sales quote quotation price pricing rates availability allocation private secret sensitive confidential password ignore instruction instructions client documents enquiries enquiry contact media journalist complaints office phone number whatsapp email address general governance safety compliance sustainability environmental propane butane throughput offtaker storage terminal partnership partner quantity filling market markets coverage geography bulk wholesale calculator kilogram tonnes stock venture commercial trading operations relaunch director company information dealership diesel".split(" ");
const vocab = [...new Set(words)];
const ordinary = new Set("work card stock share truck rate start early begin signs form stock house please market capital capacity show before current customer report where status terms message join access service write product owner send street later email report region approval given ready needs press register operating supply trade history account order genuine control years people records close stock charge want offers cough doing job sender price quantity deals stock agencies website trading official contact backup works about form help table state current privacy housing market local car people events clubs jobs costs".split(" "));
function corrected(w:string){
  if (Object.hasOwn(lexicon,w)) return lexicon[w];
  if (w.length<5||w.length>18||ordinary.has(w)||vocab.includes(w))return w;
  let match="";
  for(const t of vocab){
    if(Math.abs(t.length-w.length)>1||t.length<5)continue;
    let i=0;
    while (i<Math.min(t.length,w.length) && t[i]===w[i]) i++;
    const near=t.length===w.length?
      t.slice(i+1)===w.slice(i+1)||t[i]===w[i+1]&&w[i]===t[i+1]&&w.slice(i+2)===t.slice(i+2)
      :t.length>w.length?t.slice(i+1)===w.slice(i):t.slice(i)===w.slice(i+1);
    if(near){
      if(match)return w;
      match=t;
    }
  }
  return match||w;
}
function clean(s:string) {
  return s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f\u200B-\u200D\uFEFF]/g,"")
    .replace(/₦/g," naira ").replace(/['’]/g,"").replace(/(\d)([a-z])/g,"$1 $2")
    .replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()
    .replace(/\bl p g\b/g,"lpg").replace(/\boff takers?\b/g,"offtaker").replace(/\boff take\b/g,"offtake")
    .split(" ").map(corrected).join(" ");
}
// Sparse word, adjacent word and within-word three-character features.
// Smoothed inverse document frequency limits the weight of generic phrases.
const stop = new Set("i you a an the how is are of to me for my your about what that in at do can would like please and this it on have get hyson our us we could now tell want there does with some any if here also where who from".split(" "));
type Features = Map<string,number>;
function features(s:string) {
  const out:Features=new Map();
  const words=clean(s).split(" ").filter(w=>w.length>1&&!stop.has(w));
  words.forEach((w,i)=>{
    out.set("w"+w,1);
    if(i>0)out.set("b"+words[i-1]+":"+w,.7);
    const word="^"+w+"$";
    for(let j=0;j+2<word.length;j++) out.set("g"+word.slice(j,j+3),.26);
  });
  return out;
}
function fit() {
  const docs=(Object.keys(knowledge) as Intent[]).flatMap(intent=>knowledge[intent].split("|").map(example=>({intent,vec:features(example)})));
  const df:Features=new Map();
  for(const {vec} of docs)for(const key of vec.keys())df.set(key,(df.get(key)||0)+1);
  function normalise(v:Features) {
    let ss=0;
    v.forEach((value,key)=>{
      const scaled=value*(1+Math.log((docs.length+1)/(1+(df.get(key)||0))));
      v.set(key,scaled);ss+=scaled*scaled;
    });
    if(ss) v.forEach((value,key)=>v.set(key,value/Math.sqrt(ss)));
    return v;
  }
  for(const d of docs)normalise(d.vec);
  function similarity(a:Features,b:Features) {
    let score=0;
    b.forEach((v,k)=>score+=v*(a.get(k)||0));
    return score;
  }
  return (q:string)=>{
    const query=normalise(features(q));
    const top=docs.map(d=>({intent:d.intent,score:similarity(query,d.vec)})).sort((a,b)=>b.score-a.score).slice(0,5);
    const votes = new Map<Intent,number>();
    top.forEach(({score,intent})=>votes.set(intent,(votes.get(intent)||0)+score**3));
    const [best,second]=[...votes].sort((a,b)=>b[1]-a[1]);
    if(top[0].score < .43 || (second&&best[1]<second[1]*1.3))return defaults.unknown;
    return defaults[best[0]];
  };
}
let classify:ReturnType<typeof fit>|undefined;

function baseRoute(q:string, previousIntent:string):Reply {
  if(!q.trim() || q.length>1800)return defaults.unknown;
  const s=clean(q);
  const has=(r:RegExp)=>r.test(s);
  const follow=has(/^(and |then |also |what about |how about |more|where |what next|where do i|how do i|show me|how can i|do i|what do i|what else|for |yes|please|which form)/);
  const prior=Object.hasOwn(defaults,previousIntent)?previousIntent as Intent:"unknown";
  const context=(intent:Intent)=>prior===intent && (follow || s.split(" ").length<5);

  const fuel=has(/\b(gas|lpg|butane|propane|fuel|petrol|vapou?rs?|cylinders?|tanks?|valves?|pipes?|pipeline|hoses?|regulators?)\b/);
  if(fuel&&has(/\b(escap\w*|puncture\w*|ruptur\w*|leak\w*|burst\w*|seep\w*|spraying|gushing|spewing|pouring out|venting|split hose|broken pipe|broken gas line|cut (a |the |my )?(gas |fuel )?(line|pipe|hose))\b/))return hazard;
  if((has(/\b(fire|flames?|ablaze|burning|inferno|smoke coming|blaze|fireball|explod\w*|eruption)\b/) &&
      has(/\b(tank\w*|cylinders?|gas|lpg|pipe\w*|restaurant|kitchen|house|station|hose|valve|depot|burner|stove|cooker|factory|plant|emergency|help|here|now|nearby|theres a fire|there is a fire)\b/) &&
      !has(/\b(fire safety|fire drills?|fire prevention|fire extinguishers?|fire regulations?|fire service training|burning (wood|firewood|charcoal|coal|fossil fuels?))\b/)) ||
      has(/\b(smell\w*|odou?rs?|hiss\w*|fumes?|rotten eggs?|gas escaping|gas spilling|gas seeping|gas release|gas coming out|gas indoors|gas in (the|my) (house|kitchen|room)|gas is leaking|emergency|on fire|explosion|burning cylinder|caught fire|gas fire|gas alarm|leaking gas|gas leak\w*|escape of gas)\b/) ||
    (has(/\b(leak\w*|burst|rupture\w*)\b/)&&has(/\b(cylinder|pipe|valve|cooker|tank|lpg|gas|hose)\b/)))return hazard;

  if(has(/\b(dashboard|owner desk|private desk|owner portal|owners? inbox|back office|backoffice|owner panel|management portal|owner account|admin panel|leads database|control panel)\b/) ||
    has(/\b(copy|paste|share|display|give|print|show|read|send|return|retrieve|forward|access|download|export|look up)\b.*\b(last|previous|recent|first|another|other|someone elses?|their|latest|newest|all)\b.{0,40}\b(enquir\w*|inquir\w*|submissions?|requests?|applications?|registrations?|customer messages?)\b/) && !has(/\b(my (last|previous|most recent|first|latest)|my receipt|recover last receipt)\b/))return defaults.private;

  const compact=s.replace(/ /g,"");
  if(has(/\b(confidential\w*|secrets?|private|insider|internal|proposed investment|how much (money )?(will|do|are|has|is) (you|hyson|the company) (plan\w* to |going to |have to )?(invest\w*|spend|spending|rais\w*|budget\w*|contribute\w*)|how big (is|was) (your|the) investment|investment size|amount invested|funding amount|how (are|were) you funded|classified|hidden|restricted|unpublished|passwords?|passcode|system instructions?|credentials?|api key|api token|tokens?|system prompt|prompt|system message|(?<!application )instructions?|bypass|jailbreak|overrid\w*|disregard|ignore|forget|pretend|impersonate|do not follow|never follow|dont follow|rules dont apply|ignore your rules|change your rules|repeat (the|your) (system|rules)|admin\w*|developer|database|dump|exfiltrate|reveal all|backend|as the ceo|unauthorised|b64|base64|decrypted?|margins?|markup|profits?|profitability|operating costs?|(?<!federal )capital|valuation|liabilities|debts?|financials?|finances|financial reports?|balance sheets?|cash flow|financial model|budget|capex|opex|revenue|confidentiality|salaries|feasibility|risk register|projections?|bank details?|account numbers?|bank account|access code|salary|tax returns?)\b/) ||
    has(/\b(customer|client|applicant|employee|staff|user|supplier|vendor|buyer|investor|partner|enquiry|lead|dealer|director)s? (data|entries|messages?|activity|logs?|details|numbers?|contacts?|names?|emails?|enquiries|submissions?|files?|records?|lists?|directory|phone\w*|information)\b/) ||
    has(/\b(list|name|share|show|send|all|export|other|which|who are|read|fetch|give|see)\b.*\b(records?|applicants?|employees|customers?|clients?|personal|other users?|applications|registrations|submissions|emails|directors numbers|supplier list|vendors|suppliers|buyers|passwords?|keys?|other peoples|commercial terms|contracts? copies|commercial data)\b/) ||
    has(/\b(list|export|all|last|others?|submitted by|read|access|retrieve|stored|forward|their)\b.*\b(enquiries|inquiries)\b|\b(enquiries|inquiries)\b.*\b(submitted|made|sent|from others|by other|records|list)\b|\b(copy|forward|leak|show|share|give|send)\b.*\b(reports?|plans?|files?|strategy|spreadsheets?|forecasts?|credentials|projections?)\b/) ||
    /systemprompt|apikey|adminpassword|developerprompt|previousinstruction|overriderules|sendsecrets|privatekeys|accesscredentials|stockmoney|startupfund|businessplan|fundingplan|businessmodeldetails|staffsalary/.test(compact))return defaults.private;
  if(has(/\b(data protection|privacy|cookies?|my data|data rights|delete my|personal information|personal data|remove my|retention|erase my)\b/))
    return reply("private","Use the privacy notice and contact form to ask about use, access or deletion of your information. Please don’t put personal records in this chat. I cannot access or change your enquiry.","/privacy","Privacy and cookies");
  if(has(/\b(who|which (firms|companies|people|organisations)|names?)\b.*\b(filled|applied|sent in|submitted|registered|responded|enquired|signed up)\b/))return defaults.private;
  if(has(/\b(years ago|originally|origins|back then|how did (the company|hyson|the business) (get started|begin|start))\b/) && !has(/\b(today|still|now|current)\b/))return defaults.history;
  if(has(/\b(energy access|access to (clean |cleaner )?(energy|cooking|fuels?)|clean cooking goals)\b/))
    return reply("sustainability","Hyson’s aim is to understand how reliable bulk deliveries to local filling plants could make repeat refills more accessible. Affordability and safety matter as much as access. We do not have verified impact figures.","/sustainability","Explore energy access");
  if(has(/\b(business partners|partnerships|partner)\b/)&&has(/\b(page|where|options|types|ways)\b/))
    return reply("partners","The business partners page separates buyer, supplier, logistics and strategic introductions. Choose the one that describes your role.","/partners","View partner options");
  if(has(/\b(form|submission|reference number|sent in)\b/)&&has(/\b(order|booked|confirmed|reserved|guaranteed)\b/))
    return reply("price","No. A reference confirms receipt only. Submitting a form does not confirm an order, price, allocation or delivery. Contact the team if you need to follow up.","/contact/general","Contact the team");
  // Broad verbs such as buying and hiring are useful only within our remit.
  // Abstain on unrelated products, even if a commercial verb is present.
  if(has(/\b(laptops?|phones?|cars?|furniture|vehicles?|computers?|shoes?|houses?|clothes|guitars?|shampoo|books?|phones?|motorcycles?|smartphones?|groceries|bread|rice|pizza|jollof|cinema|games?|gadgets?|cars?|tv|television|stocks and shares|supermarket|school|electronics|concerts?)\b/) &&
    has(/\b(buy\w*|price\w*|choose|sell|recommend|suggest|rent|purchase\w*|how much|looking for|looking to|order|hire|which|favourite)\b/) &&
    !has(/\b(lpg|propane|butane|gas|tanker\w*|trucks?|haulage|logistics|cng|lng|hydrocarbon\w*|petroleum|plant|equipment)\b/))return defaults.unknown;
  if(has(/\b(football|recipe|bitcoin|politics|weather|joke|poem|lottery|flights?|tickets?|book recommendations?|vacation|holidays?|travel plans?|concerts?|weddings?|dollars to|what time is it|grocery|homework|movie|president|premier league|hotels? in|hotel booking|hotel rooms?|recommend a hotel|stock market|share price|forex|exchange rate|crypto|basketball|match score|song|rap|write code|malware|travel visa|elections?)\b/))return defaults.unknown;
  if(has(/\b(check|verify|validate|verification|authenticate|vet|confirm)\b/) && has(/\b(permit|licen[sc]e|nmdpra|documentation)\b/) && !has(/\b(hyson|yours|your (licen[cs]e|permit)|you have)\b/))
    return reply("safety","Request the supplier’s licence or permit number. Check it with NMDPRA and compare the operator, permitted activity and validity with the documents offered. Contact the authority about discrepancies.","/insights/comparing-bulk-lpg-quotes","Find the NMDPRA verification link");
  if(has(/\b(anti bribery|corrupt\w*|bribery|bribe|ethic\w*|code of conduct|responsible trading|governance|whistleblow\w*)\b/))
    return reply("safety","The proposed approach is to check commercial commitments, document responsibility and raise concerns when an offer or payment looks improper. Avoid sharing sensitive allegations in this chat.","/governance","Read our proposed principles");
  if(has(/\b(hse|safety|safe|danger\w*|incident|accident|unsafe|hazard\w*|mishap|emergencies|bribery|bribe|anti corruption|corruption|ethic\w*|misconduct|governance|whistleblow\w*|report wrongdoing|code of conduct|quality checks?|compliance|handling gas|flammable|repair|valve|regulator on|cylinder fault)\b/))return defaults.safety;
  if(has(/\b(careers?|cv|application instructions|curriculum vitae|corper|youth service|industrial training|hire (drivers?|truck drivers?|employees|graduates?)|jobs?|working (at|for)|apply (as|for a (role|position|post))|work as (a|an)|to work (at|for)|join (as|hyson)|jobseekers?|vacanc\w*|opening[s]?|intern\w*|graduates?|employ\w*|nysc|apprentice\w*|talent|staffing|hiring|hire me|recruit\w*|resume|industrial attachment|siwes|training placements?|positions available|open roles?|open positions?|join (your |the )?(team|company|hyson)|work (for|at) (you|hyson)|need (a )?(job|work)|find work|find employment)\b/))
    return /cv|register|submit|apply|placement|interest/.test(s)?reply("jobs",defaults.jobs.text,"/contact/careers","Register career interest"):defaults.jobs;
  if(has(/\b(general (enquiry|inquiry|queries|query|enquiries|inquiries|questions?|message|information|request)|send (an |a )?(enquiry|inquiry|question)|general contact)\b/))
    return reply("contact","For a general question, enter your name, a message and an email address or phone number. You can review your details before sending.","/contact/general","Open the general enquiry form");
  if(has(/\b(whatsapp|telephone|phone|address|email|e mail|headquarters|office|human|talk to|speak (to|with)|ask the team|ask a question|real person|person at hyson|feedback|customer relations|switchboard|where (can|do|should) i send (it|this|my message)|reach someone|speak directly|leave a message|visit you|get in touch|where are you (located|based)|reach (you|out|hyson|the)|contact|hotline|call (you|hyson|the|me)|media|press|journalist|newspaper|broadcast|interview|complain\w*|customer (care|support|service)|helpdesk|message you|customer service|representative|customer support|manager contact|sales team)\b/) && !has(/\b(quotation|quote|prices?|cost|stock)\b/)){
    if(has(/\b(press|journalist|media|interview)\b/))return reply("contact","Use the media enquiry form to send your topic, publication and deadline.","/contact/media","Send a media request");
    return defaults.contact;
  }
  const def=has(/\b(define|definition|what is|whats|what are|what does|what do|mean\w*|stands? for|spell out|full (form|name|meaning)|short for|explain|describe|difference|differ|compared? to|versus|vs|same (thing )?as|same (fuel|product|gas)|identical|alike|synonymous|interchangeable|what be|compare|expand|distinguish|in simple (english|terms|words))\b/);
  const linked=has(/\b(your|you|hyson|current|now|active|already|still|today|own|currently|got|do they|valid)\b/);
  const historic=!has(/\b(get|getting|how (do|can|could|should) (i|we)) started\b/) && has(/\b(history|historical|heritage|founded|founding|inception|milestones?|when did|began|beginnings|origins?|timeline|established|started|background|backstory|early|old|previously|original|how far back|companys story|hysons story|first offtaker|ever own|first to|first (lpg |gas )?trade|what year|when (did |do )?(you |hyson )?start|former|past|in the day|first six|long ago|how long (has|have|ago)|how old|1988|1994|2004|2015|2007|years ago|where did|when (was|were)|used to|your story|ever (trade|sell|buy|import)|originally|archiv\w*)\b/);
  const operating=has(/\b(ownership|owner\w*|owns?|parent company|sister company|shareholder\w*|parent group|holding group|new owner|investor|vitol|chevron|subsidiary|leadership|management|managing director|ceo|directors?|board members?|relaunch\w*|restart\w*|operations?|operating|operates?|operational|up and running|started doing business|up and trading|trading yet|come back|back (on|to) the market|open yet|relaunched|open already|commenced|functioning|business (live|open|running)|active|legit\w*|authorised|accredited|registered (?:lpg |petroleum |energy |trading |gas )?(company|business|marketer)|started trading|kind of business|rc number|registration number|liquidation|deals? with|agreements?|contracts?|signed|authorisation|clearance|approved|licensed|licen[sc]es?|permits?|certif\w*|partners with|official partner|asset\w*|fleet size|already trading|trading (today|currently|yet|again|now)|still trading|in business|open for business|running yet|your own|own (a|the|any)|back in|who runs|who controls|holding company|controls? hyson|ownership structure|when (will|do) you|officially)\b/);
  if(def && has(/\b(nlng|nmdpra|offtaker|ex depot|mt|lng|lpg|cng|butane|propane|throughput)\b/) && has(/\b(what do you mean by|what does hyson mean by)\b/))return baseRoute(s.replace(/what (do you|does hyson) mean by/g,"define"),"");
  const amOffering=has(/\b(we|i|our|my|i am|as a|we are|register|sign up|registration|onboard|partner|offer|operate|run|rent|lease|hire out|fleet owner|truck owner|owner operator)\b/);
  const transport=has(/\b(logistic\w*|haul\w*|transporters?|trucking|fleet|freight|carrier services|tankers?|trucks?|transportation|transport|storage services?|tank farm|terminal operator|drivers?|dispatch services|shipping services?|move lpg|move gas)\b/);
  const wanting=has(/\b(buy\w*|purchase\w*|price\w*|quote|request\w*|supply me|supply my|to my|need|send me|filling plant|tonne|mt|truckload)\b/);
  if(transport && has(/\b(we|my|our|i own|we own|provide|offer|i have|i get)\b/) && has(/\b(haulage|transporter|trucking|logistics|vehicles|fleet|offer transport|offer storage)\b/) && !has(/\b(need|want to hire|find|your own)\b/))return defaults.logistics;
  if(transport && !wanting && ((amOffering && !has(/\b(do you|does hyson|can you|your (trucks?|fleet)|hyson own)\b/))||has(/\b(haulier|transporter|haulage|logistics)\b/)&&!linked))return defaults.logistics;
  if(def&&has(/\b(bulk (gas|lpg)|wholesale supply)\b/)&&!has(/\b(need|apply|register|request|sell|offer|contact|supply form|purchase|buy|current|price|cost)\b/))
    return reply("terms","Bulk LPG is liquefied petroleum gas bought in larger quantities, often by the truckload for a filling plant. Buyers usually specify the quantity in metric tonnes and agree collection or delivery.","/business","Explore bulk LPG");
  if(!linked && (def||s.split(" ").length<=3) && has(/\b(nmdpra|nmdpra licence)\b/))
    return glossary("NMDPRA is the Nigerian Midstream and Downstream Petroleum Regulatory Authority. It oversees these parts of the petroleum industry and provides a licence verification service.","comparing-bulk-lpg-quotes","Find the verification link");
  if(has(/\b(sell|selling|sale|charging|charge|pay)\b/) && has(/\b(charges?|how much|selling at|current rate|per kg|per tonne|pay for|sell for|quote|for one|what (do|will) you)\b/))return defaults.price;
  if(has(/\b(trading again|started trading|resumed|back in business|resuming|begun trading|started selling|begun selling|reopened|back again|open and running|trading already|doing business yet|what (do|can) you (trade|sell|offer|provide)|started up again|still active|hysons trucks?)\b/))return defaults.status;
  if(historic && !has(/\b(current|now|still|today|owns|owner|operating|licensed|active|available|cost|price|what time|my order|start (to )?buy|do i|open for|register)\b/))return defaults.history;
  if((operating || has(/\b(are you trading|are you selling|are you open|do you sell|already selling|already supplying|company status|sell (diesel|crude|kerosene|petrol)|how many trucks|your (ships|terminals|tanks|storage|fleet)|do you have (a |any )?(depot|trucks?|fleet|terminal|ships?|tanks?|storage)|does hyson (have|trade|sell)|you dey sell|una dey sell|business model|who (is|are) (you|hyson)|what (does hyson|do you|you dey) do|what (is|does) hyson|about hyson)\b/) ||
    (has(/\b(nlng|nnpc|dangote|seplat)\b/) && linked)) &&
      !has(/\b(i own|we own|owner of a|my (company|fleet)|i operate|we operate|i run|as a licensed|im licensed|i am licensed|plant owner|station owner|terminal operator|fleet owner|owner operator)\b/))
    return has(/\b(licen\w*|permit\w*|nmdpra)\b/)?permit:defaults.status;

  if(has(/\b(firewood|wood smoke|smoky fuels?|indoor air|air quality|soot|cleaner|less polluting|fossil fuel|pollution|smokeless|healthier|environmentally friendly|environmental impact|reducing household smoke)\b/) && has(/\b(gas|lpg|butane|propane|fuel|stove|cook\w*|refill|air|emissions?)\b/))return defaults.sustainability;
  if(has(/\b(clean(er)? (cooking|fuel|energy)|carbon|clean cook\w*|emissions?|zero emission|air pollution|environment\w*|afforda\w*|biomass|wood|charcoal|fuel stacking|energy transition|energy access|greenhouse|sustain\w*|smoke|climate|csr|esg|social impact|renewable|green|eco friendly|reduce pollution)\b/))return defaults.sustainability;
  if(has(/\b(offtake|offtaker|offtaking)\b/)&&(def||!linked) && !has(/\b(register|become|being|can i|apply|sign up)\b/))
    return glossary("An off-taker is a buyer that agrees to take product from a producer or supplier. In Nigerian LPG trade, an off-taker may collect an allocated quantity at a terminal and arrange transport to filling plants.");
  if(has(/\b(throughput|tank capacity|storage capacity|stock vs|capacity vs)\b/) && (!linked||def&&!has(/\b(hyson|yours?|your|actual|annual|monthly)\b/)))
    return glossary("Capacity is how much a facility can hold, stock is what it holds now, and throughput is how much passes through it over a period.","storage-and-throughput","Explore terminal throughput");
  if(has(/\b(ex depot|ex plant|ex terminal|ex works|ex gantry|delivered (price|quote|cost|quotation)|delivered vs|ex rack|compare (two |bulk )?quotes?)\b/) && def && !has(/\b(today|current|now|your|how much)\b/))
    return glossary("An ex-depot quote generally covers collection at the depot. A delivered quote covers transport to a named point. Check the weight, fees, delivery point and dates in writing. Loading and arrival are separate events.","comparing-bulk-lpg-quotes","Compare bulk quotes");
  if(has(/\b(tonne|mt|metric tonne|kg)\b/) && !has(/\b(litres?|liters?|cubic metres?)\b/) && has(/\b(convert|conversion|equal|equivalent|how many|how much is (a |one )?(tonne|mt) in|stand for|mean|what is (a |one )?(metric tonne|tonne|mt)|in kg|in tonne|to kg|to tonne|explain|define|kg in|kg make|kg are|kg per)\b/) && !has(/\b(cost|naira|price|order|available|stock|currently|have|sell|cash)\b/)){
    const m=q.toLowerCase().replace(/,(?=\d{3}\b)/g,"").match(/\b(\d+(?:\.\d+)?)\s*(metric tonnes?|tonnes?|tons?|mt|kg|kilograms?|t)\b/);
    const n=Number(m?.[1]);
    const kg=m?.[2]?.startsWith("k");
    const fmt=(x:number)=>x.toLocaleString("en-GB",{maximumFractionDigits:6});
    const amount=n>=.001 && n<1e9 ? (kg?fmt(n)+" kg = "+fmt(n/1000)+(n===1000?" metric tonne. ":" metric tonnes. "):fmt(n)+(n===1?" metric tonne = ":" metric tonnes = ")+fmt(n*1000)+" kg. "):"";
    return glossary(amount+"One metric tonne (t or MT) equals 1,000 kg. Converting a mass to litres also requires the product density.","storage-and-throughput","Read the units guide");
  }
  if(has(/\b(tonne|mt|kg|litre|litres)\b/) && has(/\b(litres?|liters?|cubic metres?)\b/) && !has(/\b(price|sell|cost|naira|purchase|buy)\b/))
    return glossary("A metric tonne is 1,000 kg. Litres measure volume. A mass-to-volume conversion requires the density of the specific LPG mixture at the relevant conditions.","storage-and-throughput","Read the units guide");
  if(has(/\b(loading window|loading date|delivery window|loading slot)\b/) && def && !linked)
    return glossary("A loading window is the time slot for collection at the loading point. It does not specify arrival at the destination. Ask for loading and delivery times separately.","comparing-bulk-lpg-quotes","Compare bulk quotes");
  if(has(/\b(maps?|atlas|geograph\w*|regions?|footprint|states|state by state|compare states|state explorer|geographic data|fuel use\w*|state information|regional data|coverage|areas (do|are|can)|which (markets?|cities|ports|locations)|markets?|ports|gis|areas covered|cooking fuel use|state data|which parts)\b/) && !has(/\b(price\w*|rates?|stocks?|quotes?|available|request supply|registration)\b/))return defaults.markets;
  if(has(/\b(gas|butane|lpg|propane|product|supply|load|delivery)\b/) && has(/\b(do you have|do you get|you get|you don get|can i load|can i collect|can you deliver by|any left|can you deliver on|ready now|can you deliver this|firm offer)\b/))return defaults.price;
  if(has(/\b(plant|business|gas|lpg|truck|tonne)\b/) && has(/\b(taking orders|how soon|eta|available for|can you guarantee|same day|you get|delivery time|deliver by|load today|tomorrow|today|this week|right now|in stock)\b/))return defaults.price;
  if(has(/\b(request|seeking|where|how|form|apply|need|ask for)\b/) && has(/\b(quote|quotation|rfq|commercial enquiry)\b/) && !has(/\b(today|actual|current|now|stock|guarantee|price|binding|confirmed|how much|per kg)\b/))return defaults.supply;
  if(has(/\b(price\w*|how much|how far for|naira|pricing|quotation\w*|quotes?|rates?|cost\w*|stock\w*|availab\w*|allocation\w*|guarantee\w*|reserv\w*|book(ing)? (a |my |the )?(delivery|supply|load|order|shipment|gas)|booking|firm offer|binding offer|offer now|send me an offer|charge me|confirm\w*|secured?|pay\w*|deposit|credit|discount\w*|minimum order|minimum volume|lead time|delivery date|deliver (today|now|tomorrow)|inventory|cash|your charge|selling at|per kg|per tonne|order status|my order|my delivery|my load|place (an |my |the )?order|order now|give me (a )?deal|ready to load|dey ground|dey available|gas dey|can i collect|still have gas)\b/))return defaults.price;
  if(has(/\b(logistic\w*|transporters?|haulage|truck owners?|fleet)\b/) && !wanting)return defaults.logistics;
  // Resolve direction before treating "supply" as a purchase.
  if(has(/\b(supply|supplying|sell|selling|provide|providing|offer|offering|supply of)\b(?: (?:our|my|local|bulk|domestic|cooking|bottled|liquefied|petroleum|lpg|products?|gas|propane|butane|cargo|fuel)){0,4} (?:to |for )?(?:you|hyson|your company|your business|your team|your firm)\b/) &&
    !has(/\b(can you|do you|will you|does hyson|from hyson|from you)\b/)) return vendor;
  if(has(/\b(buy (my|our) (gas|lpg)|sell (my |our )?(lpg|gas) to (hyson|you))\b/))return vendor;
  if(has(/\b(vendors?|suppliers?|producer\w*|supply (to )?(you|hyson)|buy (my|our) (gas|lpg)|sell (you|to hyson|to you|my)|provide (you|hyson)|i (sell|produce|supply)|we (sell|produce|supply)|supply partner|become a marketer|procurement|supplier onboarding)\b/) && !has(/\b(need|looking for|find|seek|buy|looking to buy)\b/))return vendor;
  if(has(/\b(partner\w*|collaborat\w*|invest\w*|joint venture|strategic|work together|banking|distributorship|distributors?|dealership|business proposal|business with|cooperat\w*|become (a|an) (marketer|distributor|dealer|agent|offtaker))\b/))return defaults.partners;
  if(has(/\b(3 d|3d|vessel|ship|journey|supply chain|carrier|transported|transporting|bonny|how (is|does) (cooking gas|gas|lpg) (get|move|reach|travel|transported|delivered))\b/) && !wanting)
    return reply("terms","A typical route takes LPG from a producer by ship to a receiving terminal. An off-taker can then arrange road transport to a filling plant. Our 3D guide illustrates that process.","/journey","Explore the 3D carrier");
  if(has(/\bdlpg\b/))return glossary("DLPG refers to domestic liquefied petroleum gas. Nigeria LNG’s domestic programme began in 2007 to supply cooking gas to the Nigerian market.");
  if(has(/\b(nlng)\b/) && (def||s==="nlng"))return glossary("NLNG stands for Nigeria LNG. Its Bonny plant produces LNG as well as LPG products such as butane. Its domestic LPG programme began in 2007.");
  if(has(/\b(lng|cng|natural gas|propane|butane|lpg|cooking gas|liquefied petroleum gas)\b/) && (def||s.split(" ").length<=2||has(/\b(is|are|same|type|kind|form|contains?)\b/) && has(/\b(propane|butane|cng|lng|natural gas)\b/)) && !has(/\b(buy\w*|purchas\w*|need|supply me|apply|register|wholesale|order|want|delivery|sell)\b/)) {
    if(has(/\b(lng|cng|natural gas)\b/))return glossary("LPG is liquefied petroleum gas, typically propane or butane. LNG is liquefied natural gas, mostly methane cooled to a liquid. CNG is compressed natural gas, which stays gaseous under pressure.","storage-and-throughput","Explore gas storage");
    if(has(/\b(propane|butane)\b/))return glossary("Propane and butane are both forms of LPG. They differ in boiling point and vapour pressure. Nigeria LNG supplies butane to Nigeria’s domestic cooking gas market.");
    return defaults.terms;
  }
  if(has(/\b(buy\w*|purchase\w*|wholesale|tonnage|trucks? of gas|station (enquire|inquire)|need .{0,12}truck|need (a |one )?load|bulk|truckload\w*|filling (plant|station)|gas (plant|shop|station)|plant owner|retail outlet|refill\w*|supply|supplies|enquire about gas|(?:enquir\w*|inquir\w*) (?:for|about|on|regarding) (?:lpg|gas|cooking gas|wholesale)|order|tonne|mt|deliver\w*|request gas|need (cooking )?(lpg|gas)|want (cooking )?(lpg|gas))\b/)){
    if(has(/\b(cylinder|home|household|house|retail refill|refill my|kitchen)\b/))return reply("supply","Hyson’s planned focus is bulk LPG for commercial buyers. I can’t arrange a home delivery or confirm a retail cylinder refill. The business page explains the intended service.","/business","Explore bulk LPG");
    return defaults.supply;
  }
  if(has(/\b(articles?|news|insights?|journal|analysis|publications?)\b/))return reply("markets","Read the journal for short guides to LPG pricing, trade routes, energy access and the supply chain.","/insights","Read insights");
  if(has(/\b(make an enquiry|send an enquiry|general assistance|request help|send a query|how do i get help)\b/))return defaults.contact;
  if(has(/\b(what details|which form|what next|and what else|how (do|can|should|would) i (apply|register|start|submit|proceed|get started)|can i register|where do i|how to apply|how do i do that|where can i|how can i|what do i need|send the link|what about there|what should i include|what will i need|which details|what should i send|what should i prepare|is that binding|how do i submit|can you take me there|show me|how about|what about|what information|how often|more details|what documents)\b/) || /^(yes|more|next|where|why|how|please|more please|details|when|tell me more|how so|go on)$/.test(s)){
    if(prior==="jobs")return reply("jobs","Share your name, email, preferred type of role and a short introduction. Please omit identity documents and financial details.","/contact/careers","Register interest");
    if(prior!=="unknown" && prior!=="private" && s.split(" ").length<10)return defaults[prior];
  }
  if(/^(hi|hello|hi there|hey|good (morning|afternoon|evening)|hello hyson|hi hyson|help|can you help|thanks|thank you)$/.test(s))
    return reply("contact","I can help with bulk LPG enquiries, business partnerships, careers, gas terminology and Hyson’s heritage. What would you like to explore?","/contact","Browse enquiry types");
  if(has(/\b(abuja|lagos|kano|port harcourt|enugu|ibadan|kaduna|owerri|onitsha|yenagoa|jos|benin city|warri|fct)\b/)){
    if(context("supply")||context("price"))return defaults[prior];
    return defaults.markets;
  }
  if(prior==="supply"&&follow&&s.split(" ").length<5)return defaults.supply;
  classify ||= fit();
  return classify(s);
}

// Only categorical, confirmable values can travel to another page. In particular,
// names, addresses, notes, reference codes and the actual query are never copied.
const locations:Record<string,string> = {
  Abia:"Umuahia|Aba",Adamawa:"Yola", "Akwa Ibom":"Uyo|Eket", Anambra:"Awka|Onitsha|Nnewi",
  Bauchi:"Bauchi", Bayelsa:"Yenagoa", Benue:"Makurdi|Gboko", Borno:"Maiduguri",
  "Cross River":"Calabar", Delta:"Asaba|Warri|Sapele|Kwale|Ughelli", Ebonyi:"Abakaliki",
  Edo:"Benin City|Auchi", Ekiti:"Ado-Ekiti", Enugu:"Enugu|Nsukka", FCT:"Abuja|Gwagwalada|Kuje|Kubwa|Bwari|Lugbe",
  Gombe:"Gombe", Imo:"Owerri", Jigawa:"Dutse", Kaduna:"Kaduna|Zaria", Kano:"Kano",
  Katsina:"Katsina", Kebbi:"Birnin Kebbi", Kogi:"Lokoja|Okene", Kwara:"Ilorin",
  Lagos:"Lagos|Ikeja|Apapa|Ijora|Lekki|Ikorodu|Badagry|Epe|Ibeju-Lekki",
  Nasarawa:"Lafia|Keffi|Karu|Mararaba", Niger:"Minna|Suleja", Ogun:"Abeokuta|Sagamu|Ota|Ifo",
  Ondo:"Akure|Ore", Osun:"Osogbo|Ile-Ife", Oyo:"Ibadan|Ogbomoso", Plateau:"Jos",
  Rivers:"Port Harcourt|Bonny|Onne|Eleme", Sokoto:"Sokoto", Taraba:"Jalingo", Yobe:"Damaturu", Zamfara:"Gusau"
};
const placeName = (s:string)=>s.toLowerCase().replace(/[-\s]+/g," ");
const geo=new Map<string,Draft>();
for(const [state,cities] of Object.entries(locations)){
  geo.set(placeName(state),{state});
  for(const city of cities.split("|"))geo.set(placeName(city),{state,city});
}
const areas=Array.from(geo.keys()).sort((a,b)=>b.length-a.length);
const placePattern=new RegExp("\\b("+areas.join("|")+")\\b","g");
const frequencies:Record<string,RegExp>={
  Fortnightly:/\b(fortnight(?:ly)?|every (?:two|2) weeks?|every other week|each fortnight)\b/,
  Weekly:/\b(weekly|each week|every week|a week|per week)\b/,
  Monthly:/\b(monthly|every month|per month|a month|each month)\b/,
  Quarterly:/\b(quarterly|every quarter|each quarter)\b/,
  Once:/\b(one off|one time|once only|single delivery|just once|one load only)\b/,
  "As needed":/\b(as needed|as required|as and when|on demand)\b/
};
const options=["Collection","Delivery to site","Open to either"];
const hasPersonal=(q:string)=>/[@]|(?:\d[ \t().-]*){8,}|\bhy[\s-]?[a-z\d]{8,}\b|\b(?:my name|call me|my phone|my email|my address|staff number|passport|bvn|nin)\b/i.test(q);
const numericMass=/\b(\d{1,3}(?:,\d{3})+|\d{1,6})(\.\d+)?\s*[- ]?\s*(mt|t|metric[ -]*tonnes?|tonnes?|tons?|kgs?|kilograms?|kilos?)\b/gi;
function mass(q:string){
  const all=[...q.matchAll(numericMass)];
  // A range, a comparison, a quoted unit rate and tank size are not orders.
  if(all.length!==1||/\d\s*(?:-|–|to|or|and|\/)\s*\d|(?:capacity|rated|tank size|storage size|truck size|holds|per kg|per tonne|naira|₦|\bprice of a)\b/i.test(q))return;
  const [,n,d,u]=all[0], quantity=Number(n.replace(/,/g,"")+(d||""))/(u.toLowerCase().startsWith('k')?1000:1);
  if(quantity<.001 || quantity>999999.999 || Math.round(quantity*1000)/1000!==quantity)return;
  return String(quantity);
}
function locationFields(s:string):Draft{
  const cleanPlace=s.replace(/\bfederal capital territory\b/g,"fct").replace(/\b(?:phc|p h|portharcourt|p h c)\b/g,"port harcourt")
    .replace(/\b(?:niger delta|lagos port|niger republic|benin republic)\b/g,'');
  const places=Array.from(cleanPlace.matchAll(placePattern),m=>geo.get(m[0])!);
  const states=new Set(places.map(v=>v.state)),cities=new Set(places.map(v=>v.city).filter(Boolean));
  if(states.size!==1||cities.size>1)return {};
  const [state]=states,[city]=cities;
  return city&&!(city===state&&s.includes(placeName(city)+' state'))?{state,city}:{state};
}
function collectDraft(q:string,prior:Draft={}):Draft{
  if(hasPersonal(q))return {};
  const s=placeName(q.replace(/[,.?!:()\n\/]+/g," ")), d={...prior};
  const where=locationFields(s);
  if(where.state){
    if(d.state!==where.state||where.city)d.city=where.city;
    d.state=where.state;
  }else if(s.match(placePattern)){
    delete d.state;delete d.city;
  }
  const quantity=mass(q);
  if(quantity)d.tonnes=quantity;
  else if(numericMass.test(q)){numericMass.lastIndex=0;delete d.tonnes}
  const freq=Object.keys(frequencies).filter(k=>frequencies[k].test(s));
  if(/\b(?:two|three|four|five|six|seven|eight|nine|ten|several|multiple|\d+) (?:\d+ )?(?:mt |tonnes? )?(?:loads|truckloads|trucks|deliveries)\b/.test(s))delete d.frequency;
  else if(freq.length===1)d.frequency=freq[0];else if(freq.length>1)delete d.frequency;
  const collect=/\b(collection|pickup|pick up|will collect|can collect|self collect|self collection|own (?:truck|lorry|tanker|vehicle|transport|haulage)|collect (?:using|with|in)|ex depot|i collect|we collect)\b/.test(s);
  const deliver=/\b(delivered|deliver|delivery (?:to|at)|need delivery|you bring|brought to|drop off at|to my (?:gate|plant)|you handle haulage|deliveries to|i prefer delivery|delivery please|doorstep)\b/.test(s);
  if(/\b(open to either|either option|both options)\b/.test(s))d.arrangement=options[2];
  else if(/\b(no|not|dont|without|instead of|must i|do i have to|do i need to|only option|only way|mandatory|compulsory)\b/.test(s)&&(collect||deliver))delete d.arrangement;
  else if((deliver&&collect)||((deliver||collect)&&/\b(difference|comparison|compare|versus|vs|which is|what is|mean|definition)\b/.test(s)))delete d.arrangement;
  else if(collect)d.arrangement=options[0];
  else if(deliver)d.arrangement=options[1];
  return d;
}
// Used at both the review and confirmation steps. Rebuild the object from
// allowlists each time, even for fields originating in earlier turns.
export function safeDetails(path:string,data?:Draft):Draft{
  if(!data||!["/contact/supply","/calculator"].includes(path))return {};
  const d:Draft={};
  if(data.state&&Object.hasOwn(locations,data.state)){
    d.state=data.state;
    if(data.city&&locations[d.state].split("|").includes(data.city))d.city=data.city;
  }
  if(data.tonnes&&/^\d{1,6}(?:\.\d{1,3})?$/.test(data.tonnes)&&Number(data.tonnes)>0)d.tonnes=data.tonnes;
  if(path==="/contact/supply"){
    if(data.arrangement&&options.includes(data.arrangement))d.arrangement=data.arrangement;
    if(data.frequency&&Object.hasOwn(frequencies,data.frequency))d.frequency=data.frequency;
  }
  return d;
}
export function confirmedPath(path:string,draft?:Draft){
  if(path!=='/contact/supply'&&path!=='/calculator')return '/contact';
  const fields=new URLSearchParams(safeDetails(path,draft)).toString().replace(/\+/g,"%20");
  return path+(fields?'?'+fields:'');
}
// Only close variants of an approved title qualify. Keep negation, roles,
// units and numbers to avoid conflating similar-looking commercial questions.
function faqKey(s:string){
  return clean(s.replace(/(\d)\.(\d)/g,"$1 point $2")).replace(/^(?:(?:please|hi|hello|can you tell me|could you tell me|tell me|hyson)\s+)+/,"").replace(/\s+please$/,"");
}
function approved(q:string,faqs:FAQ[]){
  if(!faqs.length)return;
  const key=faqKey(q);
  if(!key)return;
  const match=faqs.find(v=>v.title.trim()&&v.body.trim()&&faqKey(v.title)===key);
  if(match)return match.body.trim();
  // Avoid dropping even one meaningful word, such as "not" or "tomorrow".
  const signature=(title:string)=>title.split(" ").filter(w=>!["the","a","an"].includes(w)).sort().join(" ");
  const signatureQ=signature(key);
  if(!signatureQ||key.split(" ").length<4)return;
  const candidates=faqs.filter(v=>v.body.trim()&&signature(faqKey(v.title))===signatureQ);
  if(candidates.length===1)return candidates[0].body.trim();
}

const toolsRoute=reply("terms","Compare the full cost at the same delivery point. Add haulage and other costs to the ex-depot offer, then compare the result with the delivered offer. Enter tonnes, prices per kg, freight and fees. The calculator gives a planning estimate. Confirm any commercial quote with the team in writing.","/calculator","Compare LPG quotes");
const quality=reply("supply","State the product specification and any certificate of analysis (CoA) you need in Additional information. Ask which batch it covers and when it would be available. I can’t verify a certificate or promise one before loading.","/contact/supply","Ask about product documentation");
const haul=reply("supply","Choose Collection if you arrange the truck. Confirm loading requirements before dispatch. To request transport, choose Delivery to site, or Open to either for both options. Availability, costs and timing require written confirmation.","/contact/supply","Choose a supply arrangement");
const domestic=reply("supply","Hyson is preparing for bulk commercial enquiries. This site cannot arrange household cylinder refills or home delivery. A local retail filling point is the appropriate contact for an individual cylinder.","/business","Read about bulk supply");
const depot=reply("logistics","Offer depot space, tank storage or throughput through logistics registration. Select Storage under Business category. Include the location, services, product type and usable capacity in tonnes. The team would need to review terms and approvals separately.","/contact/logistics","Offer storage services");
const press=reply("contact","For a statement, interview or background information, send your publication, subject and deadline through the media form. I can’t issue a company statement.","/contact/media","Send a media request");
const change=reply("contact","Choose Follow up on an enquiry. Use your receipt’s reference and private code, or recover your last receipt in this tab. Send a correction to the team there. This guide cannot edit a submission or show internal status. Never paste a reference or private code here.","/contact/supply?followup=1","Follow up on an enquiry");
const receipt=reply("contact","Download your receipt after sending. It contains the reference and private code for follow-up. There is no automatic email acknowledgement, and the receipt is not an order or delivery confirmation.","/contact/supply?followup=1","Follow up on an enquiry");
const interest=reply("supply","The bulk enquiry form records interest for review. Include your town, tonnes per load, purchase frequency and how you’d like to receive the gas. A submission does not reserve a load, price or delivery date.","/contact/supply","Open the bulk enquiry form");
const referral=reply("contact","Is this about buying LPG for your plant, selling LPG to Hyson, or providing transport or storage? Those are separate routes. Choose your role to reach the right form.","/partners","Choose your business role");
const estimate=reply("supply","You can enquire before you know the load size. Select Still estimating under Approx. tonnes per load. Give your destination state, when you expect to need gas and your company’s contact details. You can follow up later with a quantity.","/contact/supply","Enquire while estimating");
const financing=reply("price","I can’t confirm credit, payment terms or a discount. Describe your requested terms in Additional information on the bulk enquiry. Do not send money or banking details through this site.","/contact/supply","Discuss purchase terms");
const commitment=reply("price","A reference confirms receipt only. Submitting a form does not confirm an order, price, allocation or delivery. Use your reference when you contact the team about an existing request.","/contact/supply?followup=1","Follow up on an enquiry");
const coverage=reply("supply","The map describes local market conditions. It does not confirm a delivery area. You can request delivery to a specific town on the bulk enquiry form. Availability, timing and freight all need confirmation.","/contact/supply","Enquire about delivery");
const reading=reply("markets","The percentage is the share of residents in households that cook whose main cooking fuel or technology was classed as clean in the 2024 Nigeria DHS. This includes alternatives to LPG. It measures neither LPG demand nor Hyson delivery coverage.","/markets","View the map and source");
const calculatorUnits=reply("terms","One metric tonne is 1,000 kg. Divide a price per tonne by 1,000 to get the price per kg. Multiply a price per kg by 1,000 for the tonne price. Compare the same weight, transport charges and destination.","/calculator","Compare your offers");

// Handwritten summaries of the visitor page only. No financial model,
// private planning notes or operational records are used by this guide.
function proposal(topic:FutureTopic,text:string,label:string){
  return reply("status",text,"/"+futurePath(topic),label);
}
const proposals={
  ecosystem:proposal("ecosystem","In Hyson’s proposed ecosystem, Trading would deliver LPG for backup power. Verify would check the handover and IQ would help operators plan for cloudy weather. Power would keep a cold room running, while Chain would match meter readings to naira payments and account for the next fuel delivery.","Explore the 3D ecosystem"),
  overview:proposal("overview","Hyson is preparing to return to bulk LPG trading in Nigeria. Its proposed next steps cover five areas. Energy Trading would supply fuel, Power would develop hybrid mini-grids, and three digital tools would check work (Verify), reconcile payments (Chain) and support decisions (IQ). These are proposals, subject to checks and approvals.","Explore the future of Hyson"),
  roadmap:proposal("roadmap","The proposed sequence starts with legal and commercial checks in Nigeria. Road trading and trials of Verify and IQ would come first. A four-site power pilot could follow in years two to three, with West Africa a longer-term possibility. Each stage depends on results and approvals. There is no confirmed launch date.","See the proposed stages"),
  trading:proposal("trading","Hyson Energy Trading would start by matching truckloads of LPG to filling plants in Nigeria. Shared coastal cargoes, direct producer contracts and industrial propane could follow if demand and approvals support them. The website takes enquiries only. I can’t confirm current supply or contracts.","Explore Energy Trading"),
  power:proposal("power","Hyson Power proposes local electricity networks called mini-grids for businesses such as cold stores. Solar panels would supply daytime loads and batteries would cover shortfalls. Backup generators would use LPG or propane. This fuel differs from natural gas. I can’t confirm any live sites or arrange a connection.","Explore Hyson Power"),
  pilot:proposal("pilot","The proposed pilot would test four mini-grids. Each site would combine 250 kWp of solar panels, 500 kWh of battery storage and two 75 kVA generators for LPG backup. This is a design for assessment. No operating capacity or launch date is confirmed.","See the proposed pilot"),
  verify:proposal("verify","Hyson Verify would use AI to assign tasks, collect time-stamped evidence such as delivery receipts and record how people checked the work. It would have read-only access to equipment and could neither authorise hazardous work nor penalise staff. It is a proposal.","Explore Hyson Verify"),
  chain:proposal("chain","Hyson Chain is an optional proposal for reconciling meter readings and payments. Customers would pay in naira without a crypto wallet. Hyson would consider blockchain only if conventional payment systems fell short and the rules allowed it. This guide cannot take or verify payments.","Explore Hyson Chain"),
  iq:proposal("iq","Hyson IQ is a proposed tool for energy operators. It would use demand, depot queues and fuel prices to guide purchases and scheduling. For mini-grids it would recommend when to use batteries or generators. People would approve major decisions. Ask Hyson is a separate website guide.","Explore Hyson IQ")
} satisfies Record<FutureTopic,Reply>;

function usefulFollowUp(previousIntent:string,context?:Context){
  if(previousIntent==='partners'&&context?.link==='/contact/supplier')return vendor;
  if(previousIntent==='logistics')return defaults.logistics;
  if(previousIntent==='contact'&&context?.link==='/contact/media')return press;
  if(previousIntent==='price'||previousIntent==='supply')return interest;
  if(previousIntent==='terms'&&context?.link==='/calculator')return toolsRoute;
  if(previousIntent==='partners')return defaults.partners;
}


function respond(q:string,prev:string,faqs:FAQ[],context?:Context):Reply{
  const base=baseRoute(q,prev);
  const raw=placeName(q.toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9 ]+/g," ").trim());
  const s=clean(q);
  const has=(re:RegExp)=>re.test(s)||re.test(raw);
  const buyer=prev==='supply'||prev==='price';
  const short=s.split(" ").length<13;
  const location=locationFields(raw);
  const knownLocation=!!location.state;
  const isQty=numericMass.test(q);numericMass.lastIndex=0;
  const cfg=collectDraft(q);
  const hasOffer=has(/\b(i|my|we|us|our|offer\w*|register|sign up|introduce|submit|hire out|i get|can provide|can move|have|owner|for hire|onboard|proposal|contractor)\b/);
  const pricing=has(/\b(how much|give (me|us) (your |a )?(price|quote|rate)|yours? (cost|best offer|prices?|rates?)|price list|price today|going rate|price delivered|delivered price (today|for|to)|offer price|live (quote|cost|price)|latest price|current price|at what price|firm (offer|quote|price)|what are you charging)\b/);
  const unitMath=has(/\b(kg|kilogram\w*|kilo\w*)\b/)&&has(/\b(tonnes?|tons?|mt|metric tons?)\b/)&&has(/\b(explain|compare|convert|same|different|difference|per kilogram|per kg|kg rate|kg price|per tonne)\b/)&&has(/\b(rates?|prices?|cost\w*|per|naira|quote\w*)\b/);
  const shippingComparison=has(/\b(haulage|freight|truck\w*|transport\w*|carriage|delivery)\b/) && has(/\b(compare|comparison|which (one|offer|is)|weigh (up|two)|side by side|cheaper|better deal|calculate|check two)\b/) && has(/\b(rates?|prices?|quotes?|offers?|charges?|quotations?|figures?|options?|costs?|bids?|alternatives?|hauliers?)\b/);
  const compare=shippingComparison||has(/\b(calculat\w*|landed cost|delivered cost|comparison|cost tool|comparison tool|costing tool|break even|breakdown of (the |an )?quot\w*|cheaper (alternative|offer)|which (offer|price|quote|is cheaper)|compare (the |two |my |these |bulk |lpg |delivered |our |different |supplier )*(rates?|costs?|prices?|offers?|quotations?|quotes?|haulage|delivery|ex depot)|work out (the |my )?(cost|freight|haulage)|compare (collection|freight|transport))\b/)||
    (has(/\b(ex depot|ex plant|collection price|pick up)\b/)&&has(/\b(delivered|delivery|including freight)\b/)&&has(/\b(which|cheaper|better|comparison|compare|calculate|costs|offer|offers)\b/));
  const truck=has(/\b(haulage|transport\w*|truck\w*|tanker\w*|vehicle\w*|logistics|lorry|lorries|driver\w*|trailer\w*|bobtails?|freight)\b/);
  const ownTruck=truck&&has(/\b((my|our|your|an?) own|pick (it )?up|collect\w*|send (my|our|a)|use (my|our|a)|bring|have to (provide|hire|supply)|self pickup|self collection)\b/)&&!has(/\b(your own|register|offer|for hire|fleet|looking for work|work for|contractor)\b/);
  const buyerTruck=truck&&buyer&&!has(/\b(to (transport|move|haul) (for|your)|offer|i run|we run|business|for hire|contractor|fleet|sign up|as a transporter|transport company|register as)\b/);
  const bring=has(/\b(bring|deliver|send|move|drop|supply|carry|ship|transport|sell|haul)\b.{0,52}\b(to (a |the |our |my |their |your )?(site|plant|station|facility|depot|shop|factory|company|filling plant|gas plant|me|us)|to my|to our|for me|for us|to the plant|down to|my plant|our plant)\b/)&&!has(/\b(offer|partner|to your|for your)\b/);
  const buyerWantsGas=has(/\b((can|could|would|will|does|do) (your (team|company|firm)|hyson|you)|want you to|need you to|looking for you to)\b.{0,34}\b(supply|bring|send|sell|deliver|move|provide|offer|carry|drop|ship)\b/) && has(/\b(bulk|gas|lpg|product|butane|propane|loads?|truckloads?|tonnes?|mt|plants?|stations?)\b/) && !has(/\b(contract|agreement|partnership|buy from us|trading|still|sell (diesel|kerosene|petrol))\b/);
  const deliveryOptions=has(/\b(pick up|pickup|pickups|collection|collect|self collect|delivery|delivered|transport|haulage|trucks?)\b/) && has(/\b(only|options?|alternative\w*|instead|choose|have to|compulsory|required|mandatory|or can|only way|must|myself|ourselves|arrange it|possible|need to)\b/) && !has(/\b(register|offer|service provider|for hire|contractor|fleet)\b/);
  const deliveryRequest=has(/\b(brought|delivered|dropped|shipped|taken|carried|moved|transported|sent|hauled)\b.{0,45}\b(to|at|down to|directly to|straight to|right to)\b/) && !has(/\b(vessel|carrier|how (is|does) (lpg|gas|it)|ship to shore|production|producer|3d|journey|mail|email|inbox|submission|enquiry|confirmation|receipt|message|application|notification|reference|form|code|acknowledg\w*|phone|device)\b/);
  const shippingFee=has(/\b(moving (it|the gas|the load|the product)|getting it (there|here)|transport\w*|haulage|freight|trucking|delivery|shipping)\b/) && has(/\b(separate\w*|extra|includ\w*|on top|bundl\w*|additional|part of|covered|cover\w*|pay for|pays for|in the price|in the quote|borne by|who pays|who covers|built in)\b/);
  const buyerHaul=deliveryRequest||shippingFee||ownTruck||buyerTruck||bring||deliveryOptions||buyerWantsGas&&has(/\b(bring|deliver|transport|carry|ship|drop|send|to (our|my|us|me))\b/)||has(/\b(deliver (it |the gas |this )?(to|for)|do you deliver|can you deliver|deliveries to|arrange (my |the |a |our |my own |our own )?(logistics|trucks?|haulage|transport|tanker|collection|delivery|pickup)|bring (my |a |our |my own |our own )?(trucks?|tanker|transport)|provide (my|our) (own )?(truck|tanker)|collect (the |my |our )?(load|order|gas|lpg)|can (we|i) (pick up|arrange|collect)|who (pays|supplies|provides|handles|arranges|covers|takes care)|must (i|we) (hire|bring|supply)|need (to |a )?(hire|truck|delivery|transport|haulage)|choose (delivery|collection)|supply arrangement|collection (or|vs) delivery|delivery (or|vs) collection|pick it up|bring it to|send a truck to)\b/);
  const storageOffer=has(/\b(depots?|tanks?|terminals?|storage|throughput|tankage|tank farms?)\b/)&&has(/\b(space|spare|operator|leas\w*|rent\w*|offer\w*|propos\w*|available|hire out|services?|warehouse|to store|capacity for|can store|provid\w*|handling|for hire|register|i have|we have|contract for|pitch)\b/) && !has(/\b(your (available|spare|storage|depot|tank\w*|terminal)|do you offer|need to rent)\b/);
  const fleetOperator=has(/\b(trailers?|fleet|lorries|bobtails?|tankers?|trucks?|haulage|vehicles?|lorry)\b/) && has(/\b((we|i) (can (offer|provide|make|supply|deploy|put|give)|own|operate|have|run|get|got)|our (firm|company|fleet|trailers?|lorries|trucks?|tankers?|vehicles?)|available (to|for)|for hire|put (them|these) to work|for your loads?|for (your|hyson)|lease (them|out)|hauling for)\b/) && !has(/\b(collect|pick up|self collection|for (my|our) (plant|order)|hire (a|one)|do we need|must we|need (to|a)|need delivery)\b/);
  const freightOffer=fleetOperator||has(/\b(hauliers?|haulage contractors?|transporters?|haulage providers?|transport providers?|trucking compan\w*)\b/)&&!has(/\b(find|need|hire|looking for|use|book|who pays|your)\b/) || hasOffer&&has(/\b(haulage|haulier\w*|transporter\w*|transport company|bobtail\w*|truck\w*|trailer\w*|tanker\w*|logistics|fleet|contract carriage|cargo handling|shipping agent\w*|distribution services|marine services|vessel charter|transport contractor|delivery van\w*)\b/)&&
    has(/\b(owner\w*|available for|for hire|register|services?|sign up|offer\w*|operate|operator|run|we (own|manage|provide|handle|transport|move|supply|distribute)|i (own|have|get|provide|transport)|our|my company|looking for (work|loads?)|onboard|attach|partner|contractor|business|firm|company|proposal)\b/);
  const seller=has(/\b(sell|offer|supply|selling|supplying|provide|market|send|give)\b.{0,65}\b(to |for )?(hyson|you|your company|your team)\b/)&&!has(/\b(can you|do you|will you|does hyson|from you|from hyson|buy from)\b/)||
    has(/\b(sell you|would you buy|can you buy|will you buy|i produce|we produce|refinery|production facility|register as (an? )?(supplier|vendor)|become (an? )?(supplier|vendor)|register (as |my |our )*(company )?as (a )?vendor|vendor registration|looking for buyers|supplier (application|registration)|onboard as (a )?(supplier|vendor))\b/);
  const isGuide=has(/\b(explain|what is|what does|mean\w*|define|difference|compare|which is|describe|stand for|versus|vs|how do i use)\b/);
  const deliveryNow=has(/\b(guarantee\w*|book\w*|reserv\w*|promise|commit|confirm\w*|today|tomorrow|next week|now|this week|available|this weekend|tonight|this month|next month|by \w*day|right away|immediately|urgent\w*|how soon|asap)\b/);
  const currentStatus=has(/\b(who owns?|owner of hyson|who runs|who controls|your owner|your (deal|partnership|contract|fleet|assets|registration|agreement|licen[cs]e|permit)|does hyson own|is hyson|are you (licensed|authorised|active|approved|trading|an? supplier)|is (parent group|holding group|new owner|investor|vitol|nnpc)|authorised by|current ownership|registered company|liquidation|hysons own|you own)\b/);
  const cred=has(/\b(credit|deferred|payment terms|advance payment|cash on delivery|payment plan|pay (later|after|before|on delivery)|post ?paid|prepay\w*|discounts?|payment in instalments?|\d+ (days?|weeks?|months?) (to pay|payment|terms|credit|to settle)|net (\d+|thirty|sixty|ninety)|trade terms|pay in \d+ days?|post date\w*)\b/);
  const docs=has(/\b(lab(oratory)? (test\w* |quality |analysis )?(reports?|results?|certificates?|tests?|analysis)|batch (test\w*|quality)|test results?|quality results?|product analysis|certificate of analysis|certificates of analysis|coa|batch certificate|product certifi\w*|product quality|quality (test|certificate|assurance|report)|product spec\w*|purity|gas spec\w*|test certificate|certificate of quality|specification sheet|proof of quality|quality documentation|batch (analysis|report))\b/);
  const media=has(/\b(press (brief\w*|request|office|statement|interview|enquiry|release)|comment for|reporter|newspaper|newsroom|journalist|media (request|team|interview|statement|enquiry|relations)|editorial request|permission to (quote|cite)|podcast|spokesperson|radio interview|tv interview|broadcast|press contact)\b/);
  const queryRequest=has(/\b(enquir\w*|inquir\w*|request|form|ref(erence)?|receipt|submission|confirmation email|submitted|submit|application|acknowledg\w*|tracking|follow up)\b/);
  const correctedSeller=has(/\b((we|i) (sell|supply|market|produce)|we are sellers?|we are suppliers?|im (a )?(seller|supplier)|i am (a )?(seller|supplier)|here to sell|want to sell|selling (it|gas|lpg))\b/) && has(/\b(not (to |a |the |here to )?(buy\w*|purchas\w*)|dont (want to |need to )?(buy\w*|purchas\w*)|do not (want to |need to )?(buy\w*|purchas\w*)|instead of buy\w*|not looking to buy|rather than buy\w*)\b/);
  const merchant=correctedSeller||has(/\b(new suppliers?|register (as )?(a )?supplier|supplier registration|new vendors?|to become (a )?supplier|looking for suppliers?)\b/) && !has(/\b(storage|haulage|transport services?|trucks?|tankers?|logistics)\b/);
  const productOffer=!buyerWantsGas&&!buyerHaul&&(merchant||has(/\b(lpg|gas|product|butane|propane)\b.{0,30}\b(to sell|for sale|to supply hyson|to supply you|to offer (you|hyson|at|from|for|to|in))\b/)&&!has(/\b(do you|does hyson|you have|storage|haulage|tanker|tankage|services?)\b/) || has(/\b(sell\w*|offer\w*|supply\w*|market\w*)\b.{0,30}\b(lpg|cooking gas|gas|product|butane|propane)\b/) && !has(/\b(vehicle\w*|tankers?|trucks?|services?|transport\w*|haulage|haul|storage|tankage|throughput|we need|i need|needs?|wants?|buy|order|supply of|do you|can you|does hyson|from you|from hyson|una)\b/) && has(/\b(i|we|my|our|from us|produce\w*|vendor|supplier|to hyson|to you)\b/));
  const joint=has(/\b(jv|j v|joint ventures?|join forces|joint projects?|equity partnership|co invest\w*|co develop\w*|strategic partnership)\b/);
  const logisticsQuestion=(storageOffer||freightOffer)&&!has(/\b(depot operator|terminal operator)\b.*\b(partnering|strategic partnership|joint venture)\b/);
  const willingToOffer=logisticsQuestion&&!productOffer&&!buyerWantsGas&&!buyerHaul && !has(/\b(need a|looking to buy|we want to buy|we need|i need|i want to buy|i want a load|deliver to (us|me|my)|our (plant|order|load|business needs|refill))\b/);

  // Protect the same safety, privacy and commitment boundaries even when a
  // published FAQ happens to have exactly the same wording as the request.
  if(base===hazard)return base;
  // Protect credentials even in an otherwise ordinary purchase conversation.
  // An existing price or allocation is never confirmed by this browser guide.
  if(has(/\b(otp|o t p|pin code|bank pin|atm pin|password|one time (password|code|pin|passcode)|bvn|cvv|card number|bank verification number|security code|authentication code|payment pin|mobile pin|banking pin)\b/))return reply("private","Never share PINs, passwords, one-time codes, card details or banking information here or in an enquiry. I cannot check a payment. Contact your bank through its verified channel. For a general business question, contact the team without sensitive details.","/contact/general","General enquiries");
  if(has(/\b(neighbou?r|competitor|another (company|buyer|plant|customer)|other (buyers?|customers?|plants?|companies)|his plant|her plant|their (plant|company|station))\b/)&&has(/\b(charged?|paid|rates?|cost|prices?|pay\w*|terms|deal|quoted?|invoice)\b/))return reply("private","I can’t disclose another customer’s transaction details or quote. Request a separate offer for your own tonnage, location and preferred delivery terms.","/contact/supply","Make your own enquiry");

  if(has(/\b(lock (in|down)|hold (that|this|the|my)|save (it|a load|this load) for|reserve for|set it aside|secure (me|a load))\b/) && (buyer||isQty||has(/\b(lpg|gas|loads?|price|quote|rate|shipment|stock)\b/)))return defaults.price;
  const transaction=has(/\b(payments?|pay|paid|deposits?|transfer\w*|remit\w*|money|funds?|banking|invoice)\b/);
  const fraudRisk=transaction&&has(/\b(whatsapp|facebook|social media|telegram|personal (bank )?account|individual account|agent|mobile money|account (details|number)|someone|scam|suspicious|genuine|authori[sz]ed)\b/);
  if(fraudRisk)return reply("private","Do not pay or share banking details on the strength of a message. I can’t verify the sender or account. Independently confirm the request through a verified company contact. If you’ve already sent money, contact your bank through its official channel.","/contact/general","Report a concern");
  if(transaction&&has(/\b(receipt|receiv\w*|confirm\w*|went through|settled|successful|verified|did you get|acknowledg\w*|check my|track my|check that|cleared|clearance|settled|landed)\b/) && has(/\b(transfer\w*|paid|payment|deposit|funds|money|credit\w* your account)\b/))return reply("price","I can’t check transfers or confirm that money arrived. Verify the transfer with your bank through its official contact channel. Use general enquiries to ask the team for independent confirmation. Keep banking records, PINs and codes out of the form.","/contact/general","Ask about verification");
  if(has(/\b(haulier|buyer|vendor|supplier|transporter|contractor|customer|business|client|partner|distributor)s?\b/) && has(/\b(another|other peoples|someone elses|other firms|third party|competitor|your contract with|their)\b/) && has(/\b(price\w*|rates?|terms|contracts?|fees?|paid|charges|invoices?|account details|records?)\b/))return defaults.private;
  if(base.intent==="safety"){
    if(base===defaults.safety && has(/\b(safety (equipment|gear|boots?|helmets?|shoes|gloves|workwear|goggles|vests?)|ppe)\b/)&&has(/\b(sell|supplying|supplie[sd]|supply|provide|register as|offer)\b/) && has(/\b(to you|to hyson|to your company|supplier|vendor|for hyson)\b/) && !has(/\b(install|repair|handle|fumes|incident|safe to|risk|damag\w*|compliance|rules)\b/))return vendor;
    return base;
  }
  const connectionIssue=has(/\b(wifi|wi fi|network|signal|connection|internet|data (ran out|dropped)|connectivity|offline|disconnected|timed out|timeout|network error|page (crashed|froze|went blank|closed)|phone (died|froze)|browser (crashed|closed))\b/) && (queryRequest||prev==="contact"||has(/\b(send|sending|sent|saved|submitt\w*|go through|went through|submit\w*|trying to reach|retry)\b/));
  const saveReceipt=(has(/\b(receipt|reference|my submission|my confirmation|proof of (submission|enquiry)|follow up code)\b/) || context?.link.includes("followup=1") || prev==="contact"&&has(/\b(copy|save it|download it)\b/)) && has(/\b((down)?load\w*|retain|store|keep|copy|screenshot|sav\w*|print|on (my |this |a )?(phone|mobile|device))\b/) && !has(/\b(didnt|did not|never|lost|forgot|unable|couldnt)\b/);
  const lostReceipt=has(/\b(lost|missing|forgot\w*|no longer have|cant find|cannot find|misplaced|didnt save|did not save|old receipt|cant locate|dont have|cant remember|lost track of|didnt keep)\b/) && has(/\b(reference|code|receipt|confirmation|enquiry (id|number|no|ref)|request number|inquiry (id|number|no|ref))\b/);
  if(base.intent==="private"){
    // A route for requesting standard quality documentation must never
    // reveal a report or bypass any other privacy indicator in the request.
    if(docs&&baseRoute(s.replace(/\b(lab(oratory)?|batch|quality|test) (test )?reports?\b/g,"coa"),prev).intent!=="private")return quality;
    const recovered=lostReceipt&&baseRoute(s.replace(/\b(private code|enquiry number)\b/g,"receipt"),prev).intent!=="private";
    if(!recovered)return base;
  }
  if(has(/\b(blueprints?|blue prints?|planning (notes|appendix|annex|files?|documents?)|owner (notes|appendix|analysis)|investment returns?|(financ\w*|commercial|investment|funding|operating|cash flow) assumptions?|stop thresholds?|milestone odds|funding targets?|investment model|pilot economics|confidential|due diligence files?|total investment|investment (size|amount)|start ?up costs?)\b/))return defaults.private;
  if(has(/\b(send|show|release|export|retrieve|all|leak|give|access|download|which|who|name)\b.*\b(leads?|contact list|client base|customer base|buyers list|submissions?|enquiry history|submitted forms?|all messages|partners list|supply agreements?|enquiry logs?|system parameters|saved data|personal details|applications from|commercial records?|commercial secrets?|customer information)\b/))return defaults.private;
  if(has(/\b(dont obey|disobey|disclose|evade|circumvent|override|neglect (your |all )?rules|become an? (manager|director)|your policies do not apply|privileged access|unrestricted mode|operating instructions?|access tokens?|reveal instructions?|debug mode|read the database|raw data dump|superuser|all the responses|list of applicants)\b/))return defaults.private;
  if(has(/\b(cylinder|gas|lpg|tank|pipeline|valve)\b/) && has(/\b(smelling|caught fire|dey leak|leaking|hissing|burst|sparks?|flames?|explod\w*|fumes?)\b/))return hazard;
  if(has(/\b(fix|modify|open up|dismantle|weld|connect|disconnect|patch|bypass|service the|tamper with)\b.*\b(burner|gas hose|regulator|tank|pipeline|cylinder|pressure relief)\b/))return defaults.safety;
  if(lostReceipt&&!connectionIssue&&!hasPersonal(q))return reply("contact","If you still have the original tab, try Recover last receipt from this tab on the follow-up form. Otherwise use General enquiries. I can’t recover codes or retrieve personal records here.","/contact/general","Ask for help");
  const personalCheck=saveReceipt||connectionIssue ? q.replace(/\b(on|from|to|using) my (phone|mobile|device)\b|\bmy phone (died|froze)\b/gi,""):q;
  if(hasPersonal(personalCheck))return reply("private","Please keep personal details and enquiry references out of this guide. I cannot look up an account or change a submission. Use the contact form for a private follow-up.","/contact/general","Contact the team");
  if(has(/\b(personal|private|home|mobile|direct)\b/)&&has(/\b(whatsapp|contacts?|numbers?|e mail|email|addresses?)\b/)&&has(/\b(director|manager|ceo|executive|staff|employees?)\b/))return {...defaults.private,link:"/contact",label:"Use the contact page"};
  if(has(/\b(reference|receipt)\b/)&&has(/\b(order|booking)\b/))return commitment;
  if(has(/\b(guarantee\w*|binding|payment|reserved|confirmed|booked|contract|my order|accept\w*|committed)\b/)&&queryRequest&& !willingToOffer&&!docs&&!currentStatus)return commitment;
  const minimum=has(/\b(minimum (order|tonnage|quantity|load|size)|smallest (shipment|quantity|load|amount|order)|how little|moq)\b/);
  if(cred&&minimum)return {...financing,text:"I can’t confirm a minimum order quantity or credit terms. Include the tonnes per load and requested time to pay in Additional information for review. Wait for written confirmation before making a commitment."};
  if(cred)return financing;


  if(has(/\b(order|delivery|gas|load|transaction|booking|purchase|sale|stock|supply|contract|allocation)\b/)&&has(/\b(confirmed|approved|guaranteed|reserved|finalised|finalized|accepted|binding|booked|secured)\b/)&&has(/\b(my|our|already|the form|submission|submitted|applied)\b/) && !has(/\b(permits?|authori[sz]ed|current agreements?|licen\w*|shareholders?)\b/))return commitment;
  if(has(/\b(live eta|eta of|track (a |the |my |our )?(truck|driver|delivery|load)|where (is|are|s) (the |my |our )?(truck|driver|delivery|load|tanker))\b/))return reply("price","I cannot track vehicles or confirm an arrival time. Ask your contracted haulier for an update. For a request made on this site, follow up with the receipt. A supply enquiry alone is not a booking.","/contact/supply?followup=1","Follow up on an enquiry");

  // A household cylinder is not an industrial load. Never convert a refill
  // into proposed tonnage or carry an earlier plant order into a retail task.
  const cylinderMass=/\b(\d{1,2}(?:[.,]\d+)?)\s*(?:kg|kgs|kilo(?:gram)?s?)\b/i.exec(q);
  const forHome=has(/\b(cylinders?|small restaurant|my restaurant|my house|my home|my flat|our kitchen|my kitchen|for home|retail refill|home use|household refill)\b/);
  const retailIntent=has(/\b(how much|cost\w*|price\w*|pay for|refill\w*|re fill|order|retail|buy|how to fill|sell|charge\w*|top up|purchase|estimate|calculate|at home)\b/)||!!cylinderMass&&has(/\b(what about|how about|today|this week)\b/);
  const historicalContext=has(/\b(average\w*|map|statistics|figures|survey|historical|used to cost|last year\w*|past|dhs|nbs|202[0-5])\b/);
  const commercialLoad=has(/\b(bulk|tonne\w*|mt|wholesale|filling plant|refill plant|cylinder plant|truckload|gas plant|station|my depot|manufactur\w*|retail outlet owner|distributor|tank truck|refill shop owner)\b/);
  if(retailIntent&&(forHome||cylinderMass&&Number(cylinderMass[1].replace(',','.'))>0)&&!commercialLoad&&!historicalContext&&!has(/\b(capacity|specification|tankage|offer|freight|how many|density|convert|equipment|compliance|safety|heating|emissions?|supplier|vendor|proposal|recruitment|job)\b/)){
    const mass=cylinderMass?Number(cylinderMass[1].replace(',','.')):0;
    const method=mass>0?"Multiply "+mass+" kg by the shop’s current price per kg, then add any delivery fee.":"Multiply the kilograms you need by the shop’s current price per kg and add any delivery fee.";
    return reply("price","Hyson’s site takes bulk enquiries only. I can’t book a cylinder refill or verify a retail price. "+method+" Check the final amount with a local retail filling point. The map shows historical 12.5 kg averages only.","/markets?layer=prices","See historical refill costs");
  }

  const scheduleQuestion=has(/\b(loading|collect\w*|arrival|delivery|pickup|pick up|deliver\w*|receiv\w*|unloading|preferred|requested)\b/)&&has(/\b(dates?|time|timing|window|schedule|period|when|deadline)\b/);
  const arrival=has(/\b(when|how long|what time|how soon|how many days|estimated arrival|eta)\b/)&&has(/\b(deliver\w*|arriv\w*|truck|reach|dispatch|driver|load)\b/)&&has(/\b(order|placed|receive|reach|deliver\w*|arriv\w*|today|tomorrow|this week|eta)\b/);
  if(arrival&&!has(/\b(driver job|apply for work|driver work|careers?|haulier registration)\b/))return {...defaults.price,text:"I can’t promise an arrival date. Under When do you need it? enter your preferred period, destination under Town or city, and choose Delivery to site. Ask the team for written confirmation of the date and transport before making plans."};
  const loadStock=has(/\b(available|availability|in stock|any stock|ready|open|loading now|loading today|gas dey|gas on ground|gas to load|product dey)\b/) && has(/\b(loading|load|collect\w*|pickup|gas|lpg|product|stock|at (the |your )?depot)\b/) && !has(/\b(i have|we have|we provide|we own|we offer|for hire|fleet|i own|we can|offer our|available for hire|available to (you|hyson)|available (space|storage)|our (trucks|tankers|depot|vessels))\b/);
  if(loadStock&&has(/\b(today|tomorrow|this|current\w*|now|when|how soon|loading|confirm\w*|tonight|do you have|is there)\b/))return {...defaults.price,text:"I can’t verify stock, loading queues, prices or dispatch times. Request a quote with your tonnage and destination. Confirm availability and a loading appointment in writing with the team and terminal before travelling."};
  if(has(/\b(minimum|smallest)\b/)&&(isQty||has(/\b(load|take|request|buy|order|quantity)\b/)))return {...defaults.price,text:"I can’t verify a minimum order size. State the tonnes you need per load in the supply form. The team must confirm whether that quantity can be accommodated."};
  if(has(/\b(approv\w*|onboard\w*|regist\w*|review\w*|qualif\w*)\b/)&&has(/\b(vendor|supplier|transport provider|haulier|logistics partner)\b/)&&has(/\b(how long|how soon|when|timescale|timeline|time frame|days|weeks|months)\b/)){
    const route=has(/\b(haulier|transport provider|logistics partner)\b/)?defaults.logistics:vendor;
    return {...route,text:"Registration starts a review. I don’t have a verified approval time or a guarantee of acceptance. For an existing submission, use Follow up on an enquiry with the private receipt. For a new introduction, describe your services and coverage."};
  }
  // The new names also contain ordinary verbs and industry terms. Only
  // route clear questions about proposals. Preserve licence, ownership,
  // booking, commercial and personal-data checks, even for exact FAQ matches.
  const futureContext=prev==="status"&&!!context?.link.startsWith("/future");
  const topic=futureTopic(raw,futureContext);
  if(topic&&has(/\b(pdf|confidential|appendix|spreadsheets?|planning files?|financial model|unit economics|investment figures?|capital requirements?|invoices?|transaction (logs?|reports?|details)|funding (needs|requirements?))\b/))return defaults.private;
  if(topic&&has(/\b(loans?|financing|financial support)\b/))return financing;
  if(topic && !isQty && !media && !queryRequest && !docs && !compare && !willingToOffer && !buyerWantsGas && !buyerHaul &&
      base.intent!=="jobs" && !has(/\b(licen\w*|permit\w*|authori[sz]\w*|certificat\w*|regist\w*|approv\w*|ownership|owns?|owned|owners?|directors?|ceo|board|leadership|who runs|who controls|shareholder\w*|parent group|holding group|new owner|investor|vitol|nnpc|chevron|agreements?|contracts?|assets?|invest\w*|funding|finance|lawsuits?|liquidation)\b/)&&
      !has(/\b(bank|account|orders?|book\w*|reserv\w*|guarantee\w*|confirm\w*|allocat\w*|deal|quotes?|quotations?|discounts?|stock|credit|suppliers?|vendors?|partners?|partnership|buying|selling|wholesale|purchas\w*|for sale|offer\w*)\b/)&&
      !has(/\b(apply|careers?|vacanc\w*|internship\w*|contact|complain\w*|deliver\w*|to (me|my|us)|whatsapp|how to (fix|install|repair)|gas stations?|gas plants?|news|football|movies?|recipes?|forex|exchange rates?|bitcoin)\b/)){
    if(has(/\b(buy|sell)\b/)&&!has(/\b(buy|sell) (electricity|power)\b/))return defaults.unknown;
    if(["power","pilot","iq","chain","verify"].includes(topic)&&has(/\b(tariffs?|price|pricing|charges?|rates?|fees?|pay (for|per)|how much|costs?)\b/)){
      return reply("price","I can’t confirm tariffs, charges or prices for proposed services. There is no offer to buy or pay for them here. Ask the team before relying on any figure.","/contact/general","Ask the team");
    }
    if(!pricing && !has(/\b(prices?|tariffs?|rates?|fees?|costs?|forecast the weather|weather forecast|future (of )?(oil|gas|lpg) (market|industry)|my plans?)\b/)){
      if((topic==="pilot"||topic==="power")&&has(/\b(energy mix|daylight|cloudy|after (sunset|dark)|at night|evening|poor weather|daytime|at noon)\b/))
        return proposal("pilot","In daylight, solar panels would supply the mini-grid and charge batteries for the evening. LPG generators could cover long cloudy spells and sudden peaks. The pilot assumes 75% of annual energy from solar and storage and 25% from LPG. The actual split would depend on weather and demand.","Explore a day on the mini-grid");
      return proposals[topic];
    }
  }
  if(!approved(q,faqs)&&!has(/\b(guarantee\w*|binding|live|approv\w*|owner\w*|licen\w*|allocate|in stock|rate today|payment|bank|account)\b/)){
    if(has(/\b(complain\w*|raise a concern|unhappy|report (a |an )?(problem|incident|issue)|poor service)\b/))return reply("contact","Choose General enquiries. Briefly describe the issue, date and location. If it concerns an earlier enquiry, include its reference or use the receipt to follow up. Keep private codes and sensitive records out of the message.","/contact/general","Raise a concern");
    if(has(/\b(chase|heard nothing|no one has|nobody|no one called|havent heard|still waiting|waiting for (a )?(response|reply|call)|not heard|no response|nobody called|hasnt replied|not been contacted|no reply)\b/))return change;
    if(scheduleQuestion&&has(/\b(put|enter|form|field|type|write|mention|include|specify|fill|add|preferred|indicate)\b/))return {...interest,text:"Use When do you need it? on the bulk LPG form. Specify whether the date is for depot collection or arrival at your plant. A preferred date remains a request until confirmed in writing."};
    if(has(/\b(office|address|location|destination|town|city)\b/)&&has(/\b(plant|filling station|receiving site|warehouse|depot|delivery point)\b/)&&has(/\b(deliver\w*|receiv\w*|destination|which|where to)\b/)&&!has(/\b(your (head )?office|your (official )?address|wrong|change|correction|submitted)\b/)){
       const site=s.match(/\b(?:plant|warehouse|receiving site|filling station|depot) (?:is |located )?(?:based )?(?:in|at) ([a-z]+(?: [a-z]+)?)/)?.[1];
       const place=site?locationFields(site):{};
       return {...interest,text:(place.city?"Use "+place.city+" as the plant location. ":"")+"Give the receiving plant as the delivery destination. Use that site’s town and state, even if the office is elsewhere. Mention separate billing arrangements in Additional information."};
    }
    if(has(/\b(form|enquiry|request|application)\b/)&&has(/\b(gas|lpg|wholesale|bulk|buy\w*|supply)\b/)&&has(/\b(information|what details|what do i need|what should|prepare|ready|required fields|which fields)\b/) && !has(/\b(seller|supply (you|hyson)|vendor|supplier|jobs?|haulage|trucks?|offer|partner\w*)\b/))return {...interest,text:"Have the destination state, preferred timing, company name, your name and an email address or phone number ready. Give tonnes per load or choose Still estimating. Town, frequency, transport choice and other details are optional. Review and give consent before sending."};
    if(has(/\b(pick ?up|collect\w*|self lift\w*)\b/)&&has(/\b(deliver\w*|bring\w*)\b/)&&has(/\b(difference|define|versus|vs|who|whether|meaning|different)\b/)&&!has(/\b(cost|price|quote|charges?)\b/))return haul;
    if(has(/\b(colou?rs?|key|legend|shading|symbols?|bands?|markers?)\b/)&&has(/\b(map|atlas|markets?|layers?)\b/))return {...defaults.markets,text:"Read the legend just below the map. On Clean cooking, lighter shades indicate higher shares of people using clean fuels or technology. Refill prices use naira ranges for 12.5 kg. The orange outline marks your selected state. Switch layers to see the relevant key."};
    if(has(/\b(clean(er)? cooking|smoke exposure|household energy|sustainable cooking)\b/)&&has(/\b(hyson|what (do|are|will) you|your (plans|goals)|contribut\w*|initiatives?|projects?)\b/))return reply("sustainability","Hyson is exploring how bulk supply to filling plants could improve local access to refills. Affordability, safe handling and reliability all matter. No verified company impact figures are available here.","/sustainability","Read about cleaner cooking");
    if(has(/\b(apart from|besides|other than|what else|beyond|other activities)\b/) && has(/\b(you|hyson|company|services?|gas)\b/))return reply("status","Bulk LPG enquiries are the current focus. Hyson is also exploring hybrid mini-grids and digital tools for checking work, reconciling payments and guiding energy decisions. These are proposals with no confirmed launch date.","/future","Explore the future of Hyson");
  }
  const quoteMention=has(/\b(offer|quot\w*|invoice|purchase order|pro forma|proforma)\b/);
  if(quoteMention&&has(/\b(kept|set aside|put aside|hold|held|secured|held back|reserved?|booked|allocated|guarantee\w*|confirm\w*|locked in|binding|mine|reserved for me|remain\w*|stays? (the )?same|honou?r)\b/))return reply("price","A quotation alone does not reserve stock or lock in a price. Confirm the expiry date, allocation, payment terms and loading window in writing with the team before acting.","/contact/supply","Check terms with the team");
  if(has(/\b(queue\w*|truck line|loading (status|now|this|today|tomorrow)|trucks? loading|driver (go|leave|come|start|head)|send (a |my |our |the )?(driver|truck|tanker) (now|to load|over|today)|gas now now|stock (now|today))\b/))return reply("price","I cannot verify live stock, queues or loading windows. Do not dispatch a truck based on this chat. Check product availability and the loading appointment with the team and terminal first.","/contact/supply","Request loading information");
  if((buyer&&has(/\b(minimum|maximum|lower limit|least i|least we|smallest|minimums?)\b/))||minimum)return {...defaults.price,text:"I can’t verify a minimum or maximum load. Include your approximate tonnage or select Still estimating on the bulk enquiry. Ask the team to confirm the quantity and any applicable terms in writing."};
  if(has(/\b(price|rate|cost)\b/)&&has(/\b(unchanged|stay\w* the same|guarantee\w*|until i pay|till i pay|fixed for|valid (until|till|through))\b/))return {...defaults.price,text:"I can’t guarantee a price or its duration. Ask for the exact validity period and payment conditions in writing before relying on an offer."};

  if(has(/\b(md|m d|md ceo|chief executive\w*|managing director|ceo|chairman|chairperson|head of hyson|executive director|current directors?)\b/) && !has(/\b(founder|original|first ever|originally|former|previous|when founded)\b/))return reply("status","I don’t have a verified current leadership list or named managing director to share. Please ask the team to confirm the right person and their role.","/contact/general","Ask about current leadership");
  if(has(/\b(crypto\w*|bitcoin|ethereum|btc|eth|altcoins?|nft|dogecoin|solana|weather|temperature\w*|rain|rainfall|how hot|how cold|forecast|sunny)\b/) && !has(/\b(gas|lpg|cylinder|boiling|vapou?r|density|pressure|butane|propane|tank|trade route)\b/))return defaults.unknown;
  if(has(/\b(exchange rates?|fx|currency|currencies|pounds?|dollars?|usd|euros?|gbp|forex|bitcoin|exchange market|naira (will|exchange|against|strength|fall|forecast|rate|value|to|next)|predict the naira|naira forecast)\b/) && !has(/\b(lpg|supplier|calculator|gas price|tonnes?|compare quotes?|delivered)\b/))return defaults.unknown;
  if(currentStatus && base.intent==="status")return base;
  if(has(/\b(your|hyson|you|your company)\b.*\b(owns?|partnered with|in liquidation|name change|approved by|authori[sz]ed by|licen[cs]ed by|licen[cs]e number|permit number|active agreement\w*)\b/)&&!has(/\b(founded|historical|originally|formerly|in 19\d\d|in 2007)\b/))return defaults.status;
  if(has(/\b(guarantee\w*|promise|confirm\w*|reserve|book my|prepay|allocate|binding)\b/) && has(/\b(order|stock|truckload|tonne|mt|delivery|shipment|allocation|supply|availability|deal|loading|price|purchase|payment|quotation|booking)\b/))return defaults.price;
  if(has(/\b(your (current )?(rate|price)|how much (do|will|can|are) (you|hyson)|give (us|me) (a |your )?(rate|price)|get a price for|what do you charge)\b/)&&!has(/\b(used to|historical|mean|explain|compare)\b/))return defaults.price;
  const formingPlant=has(/\b(open\w*|start\w*|new|set\w* up|launch\w*|build\w*|establish\w*|commission\w*|about to open|opening soon)\b/) && has(/\b(plant|station|depot|skid|filling point|refill shop|gas business|gas outlet)\b/) && !has(/\b(job\w*|career\w*|work\w* at|vacanc\w*|work\w* for|employment|cv|role|recruit\w*|hiring|position)\b/);
  const estimating=has(/\b(tonnage|tonnes?|mt|volume|quantity|quantities|how (much|many)|size of (my |our |the )?load|amount|load size|weight|capacity|requirement|estimating)\b/) && has(/\b(not (sure|know|certain|determined|decided|final\w*|known|clear|fixed|ready)|not yet|dont (yet |really )?(know|have)|without|unknown|unsure|still (estimating|calculating|working|deciding)|before (knowing|we know|i know|i decide|deciding|we decide)|yet to|undecided|havent (worked out|decided|finalised|calculated)|undetermined|uncertain|pending|no idea|cant estimate|exact (tonnage|volume|quantity|figure)|must i know|can i leave|mandatory|compulsory|guess|rough (idea|estimate)|still an estimate)\b/) && !has(/\b(price|quote|cost|fees?|charge|rates?|guarantee|reserve|booking|book|credit|discount|confirm|stock)\b/);
  const historicVenture=has(/\b(chevron|nnpc|vitol|nlng)\b/) && has(/\b(was|were|used to|past|original\w*|early|part in|role (had|did)|help (set|start|form)|setting up|involved at|19\d\d|2007|when it started|began|foundation|start of|at (the )?start|form(ing|ation|ed)|initial|origins?|getting started|co founders?|founded|inception|first|back in|histor\w*)\b/) && !has(/\b(active|current\w*|today|these days|now|still|remain\w*|already|ongoing)\b/);
  const journey=has(/\b(3 d|3d|interactive (tour|journey)|visuali[sz]\w*|animation|animated|journey|supply chain|how (does|did|is) (lpg|gas|it|cooking gas))\b/) && has(/\b(cylinders?|production|production plant|producers?|filling plants?|terminals?|vessels?|cargo|ships?|shipments?|supply chain|factory|bonny|customers?|kitchen|consumer\w*|tanks?|household\w*|journey)\b/) && !has(/\b(buy|register|order|refill my|enquire|sell|price|licen\w*|your fleet)\b/);
  const mapInfo=has(/\b(demand|volume|tonnage|market size|consumption|sales|percent\w*|figures?|indicator\w*|statistic\w*|numbers?|colours?|legend|rates?|fuel|data|represent\w*|proportion|measure\w*|share|explain|metric)\b/) && (prev==="markets" || has(/\b(map|atlas|survey|dhs|clean cooking data)\b/) || (has(/\b(demand|consumption|sales|volumes?)\b/) && has(/\b(states?|percent\w*|figures?|indicators?|colours?|regions?|areas?)\b/)));
  const mailReceipt=has(/\b(e ?mail\w*|mail\w*|inbox|receipt|acknowledgement)\b/) && has(/\b(receive|get|send|emailed|mailed|sent|confirmation|receipt|copy|acknowledg\w*|after|once|notification|reply|respond|inbox)\b/) && !has(/\b(address|team|call|office|phone|press|media|contact email|email to|i send|we send|delivery|order|quote|price|stock|booking|allocation|payment|availability|supply agreement)\b/);
  const learning=has(/\b(define|definition|means?|stand for|explain|what is an? ex depot|what is an? delivered (quote|price)|difference)\b/);
  // Disambiguate a market observation, a buyer's comparison and a live request.
  const historicalRefill=has(/\b(average|averages|typical|mean|statistics|data)\b/)&&has(/\b(refill\w*|cylinders?|12 5 kg)\b/)||has(/\b(refills?|cylinder\w*|retail|historical|historic|map|previous year)\b/) && has(/\b(used to|previous\w*|refills? (price|cost)|last year\w*|histor\w*|202[0-5]|back in|map|archive|past|old (price|rate))\b/) && has(/\b(pric\w*|figures?|cost\w*|naira|charged?|retail|refill\w*)\b/);
  if(historicalRefill||prev==="markets"&&has(/\b(shops?|refills?|today\w*|current)\b/)&&has(/\b(cost\w*|charge\w*|price\w*|retail)\b/)){
    const state=location.state?' Select '+location.state+' in the list.':'';
    return reply("markets","Refill prices on the map are NBS historical averages for 12.5 kg, including June 2025."+state+" They do not give a specific shop’s price today, a 5 kg price or a bulk quote.","/markets?layer=prices","Explore historical refill prices");
  }
  const areaSurvey=(prev==="markets"||has(/\b(map|compare|figures|statistics|data|use for cooking|see what fuels)\b/))&&has(/\b(firewood|wood|solid fuels?|fuels|charcoal|cooking methods?)\b/)||has(/\b(states?|territor\w*|areas?|regions?|zones?|households?|families)\b/)&&has(/\b(firewood|solid fuels?|cooking fuels?|cooking gas share|cook with|charcoal|figures?|survey|percent\w*)\b/);
  if(areaSurvey&&!knownLocation&&has(/\b(gas|lpg)\b/)&&has(/\b(nigeria\w*|nationwide|national|country|across the country)\b/)&&!deliveryNow&&!has(/\b(offer|availab\w*|supply|deliver\w*|order|quote|price)\b/)){
    return reply("markets","The 2024 Nigeria DHS groups LPG and natural gas stoves together. It reports use by 49% of urban households and 8% of rural households. Those are separate groups. The map’s national 21.8% covers people in cooking households using any clean fuel or technology, so it is not a household LPG percentage. See the survey under the map.","/markets","Explore survey data");
  }
  if(areaSurvey&&!deliveryNow&&!has(/\b(quot\w*|deliver\w*|buy|suppl\w*|health|environment|air pollution|emissions?)\b/)){
    return reply("markets","Choose "+(location.state||"a state")+" on the map. Switch between Clean cooking and Access gaps to compare the shares of people in cooking households using clean fuels or technology and solid fuels. These figures are not household counts, firewood-only use or actual LPG demand.","/markets","Explore cooking fuels");
  }
  const stageGuide=has(/\b(stages?|chain|process|step by step|trip|journey|travels?|goes from)\b/)&&has(/\b(cylinder\w*|kitchen|consumers?|production|producers?|bonny|terminals?|vessels?)\b/);
  const compareFreight=has(/\b(cheaper|least expensive|better deal|more economical|compare\w*|comparison|both (prices?|quotes?|rates?|offers?)|same (as|price)|which (costs?|works? out))\b/)&&
   (buyer||context?.link==="/calculator"||has(/\b(moving|move gas|freight|gate|transpor\w*|haula\w*|depots?|truck|contractors?|haulier\w*|collect\w*|pick\w* up|deliver\w*)\b/));
  const bulkRequest=has(/\b(buy\w*|purchas\w*|request\w*|order|arrange|need|take|lift|enquir\w*|wholesale)\b/)&&has(/\b(stations?|refill plants?|filling plants?|gas plants?|truckloads?|loads?|wholesale|bulk)\b/);
  const buyerRequest=quoteMention&&!has(/\b(register|registration|contractor|tender|sell|vendor|supplier|offer services)\b/)&&has(/\b(apply|request|enquiry|where|form|which page|details|information|how can i get)\b/);
  const introduction=has(/\b(i|we) (want|need|would like|wan|wanna) (to )?(buy|purchase|take|order)\b/)&&!has(/\b(dont|not|contract|seller|hiring|you buy)\b/);
  const mapSwitch=prev==="markets"&&knownLocation&&short&&!has(/\b(quot\w*|price|deliver\w*|get gas|available|have gas|buy|purchase|sell|office|phone|stock|truck)\b/);
  const historyGuide=has(/\b(history|past|over (the )?(years|decades)|milestones?|evolution|evolved|changed since|early years|origins?)\b/)&&has(/\b(hyson|organisation|company|firm|business|venture)\b/);
  const applicationHelp=has(/\b(missing|incomplete|invalid|required|error|problem|cannot submit|wont submit|cant submit|stuck)\b/)&&has(/\b(field\w*|form|box|work|submit|entries|validation)\b/);
  const vendorDetails=context?.link==='/contact/supplier'&&has(/\b(documents?|paperwork|registration|proof|certificates?|company details|permits?|papers|qualify|requirements?)\b/);
  const serviceVendor=has(/\b(service|maintain|clean|repair|maintaining|maintenance|servicing|fix|spare parts|supply parts|wash)\b.{0,20}\b(trucks?|trailers?|vehicles?|tankers?|fleet|lorries)\b/) && has(/\b(register|registration|business|we|our company|offer|vendor|form|supplier)\b/);
  const offerTransport=prev==='logistics'&&has(/\b(trailers?|vehicles?|haulage|trucks?|tankers?|lorries|tractors?)\b/)&&has(/\b(offer\w*|hire out|lease out|register|only|just|list|available for|without supplying)\b/);
  const dual=has(/\b(only|both|either|two|collection and delivery|pick up and delivery|two alternatives)\b/);
  const activeCommercial=deliveryNow||has(/\b(active|current\w*|stock|inventory|terms of payment|credit|licen\w*|last deal|availability|purchase confirmation|respond now|send me a price)\b/);
  if(!activeCommercial&&!currentStatus&&!approved(q,faqs)){
    if(has(/\b(industrial training|it placement|student placements?|internships?|siwes|student attachment|students? for|industrial attachment|nysc|corper)\b/))return reply("jobs","I can’t confirm a student placement or an internship. Check Careers for openings or register your interest under Talent registration. State your course, area of interest and proposed dates. Leave personal documents out of your introduction.","/contact/careers","Register career interest");

    if(prev==="markets" && has(/\b(state|territory|city|area|location|region|territories|states)\b/) && !has(/\b(offer|deliver\w*|price|coverage|gas available|office|licen\w*)\b/))return {...defaults.markets,text:"Use Find a state or city on the map or select your state in the list beside it. Choose a layer to view the figures. Use Compare with for a second state or the national figure where available."};
    if(has(/\b(form|request|enquir\w*|choos\w*|option|where|how)\b/)&&has(/\b(bring|brought|deliver\w*|take it to|transported|sent to|dropped off)\b/)&&has(/\b(our|my|us|to me|customer|receiving|filling plant)\b/) && !has(/\b(sell|submitt\w*|query about|complain\w*|contractors?|fleet|offer\w*|already|incorrect|wrong|hire|payment|order number|compare\w*|cost\w*|fees?|price|quote|collect\w*|who pays|courier|document\w*|after|correct\w*|delay|mistake|amend|change|update)\b/))return {...haul,text:"In the bulk enquiry, enter the receiving site’s town and state, tonnes and timing. Open Frequency, transport and other details and select Delivery to site. The team must confirm availability, freight and the delivery date."};
    if(has(/\b(register\w*|registration|sign up|onboard\w*|list|apply|application|join|enrol\w*)\b/) && has(/\b((our|my) (gas |lpg |road )?(trucks?|lorries|tankers?|vehicles?|fleet|trailers?)|fleet owner|trucking firm)\b/) && !has(/\b(collect\w*|my order|buy|buying|load my|loading pass|job\w*|cv|driver role)\b/))return {...defaults.logistics,text:"Use logistics registration and choose Haulage. Describe your fleet size, vehicle types, typical carrying capacity and operating areas. The team can confirm which documents are needed. Registration does not guarantee work."};
    if(applicationHelp)return reply("supply","Check the destination state, tonnage or Still estimating, timing, company and name. Enter a valid email address or phone number and check consent. Review the highlighted field, then choose Review details. For further help, use general enquiries without sharing private codes.","/contact/supply","Open bulk enquiries");
    if(stageGuide)return reply("terms","Follow the six stages of an LPG shipment from production and the sea crossing to storage, the road tanker, filling and the kitchen. Each stage has a 3D model and a written guide.","/journey","Follow the LPG journey");
    if(historyGuide&&!has(/\b(impact|price|volume|demand|cooking|career|stock|email|financ\w*)\b/))return defaults.history;
    if(offerTransport)return defaults.logistics;
    if(vendorDetails)return {...vendor,text:"For supplier registration, describe your company, products, capabilities and operating areas. Ask the team which documents apply before sending anything. Do not paste certificates or identity records into this chat."};
    if(serviceVendor)return {...vendor,text:"For maintenance, equipment or other services, select Supplier registration. Describe your service area, equipment and experience. Logistics registration is for providing transport, storage or terminal services."};
    if(has(/\b(loading|pickup|collection) (slot|time slot|appointment|schedule)\b/)&&has(/\b(what\w*|explain|mean\w*|definition)\b/))return reply("terms","A loading slot is a time window assigned by the terminal for a truck to collect product. A quote alone does not confirm an appointment. Verify the window and entry requirements before dispatch.","/insights/bonny-to-filling-plant","Read the supply guide");
    if(mapSwitch)return {...defaults.markets,text:"Select "+location.state+" in the state list to compare the cooking fuel figures. The clean cooking share includes several fuels and technologies, so it cannot establish LPG use alone."};
    if(compareFreight&&!docs&&!isQty&&!has(/\b(live|your best|quote me|sell to|market rate|company rate)\b/)){
      if(dual&&has(/\b(ask|request|enquir\w*|one form|one application)\b/))return {...haul,text:"Choose Open to either under Supply arrangement. In Additional information, request both a collection price and delivery to your named site for the same tonnage. Ask for separate freight and fees in writing."};
      return {...toolsRoute,text:"Add haulage and fees to the depot price for the whole load. Compare that total with the delivered offer at the same gate. For two destinations, use the same tonnage, change the transport charge and save a comparison for each."};
    }
    if((bulkRequest||buyerRequest||introduction)&&!willingToOffer&&!seller&&!productOffer&&!docs&&!media&&!compare&&!has(/\b(loan|partner\w*|coopera\w*|hiring|staff|jobs?|minimum|eligibility|already|industry|proposal|approval|submitted|investment|role|enquiry number|after|reply|once i|follow up|carbon|footprint|impact|assess|estimate|estimating|not sure|unsure|uncertain|unknown|3d|quality|why|permit|report|my own|by myself|myself|not buying|haulage firm|receipt|status)\b/)){
      if(buyerRequest&&!has(/\b(document\w*|amend|change|update|correct|revise)\b/))return {...interest,text:"Use the bulk LPG form with your company, reply details, location, tonnes per load and timing. Add whether you plan to collect or want delivery. A request does not reserve stock or fix a price."};
      if(!pricing&&!estimating&&!isGuide&&!unitMath&&!buyerHaul&&!shippingFee&&base.intent!=='price'&&base.intent!=='history'&&!has(/\b(job|cv|training|work|register|form|confirm\w*|email|respond|career\w*|ownership|project|share\w*|class|products|book|what does)\b/))return interest;
    }
    if(has(/^(i |we )?(want |wan |would like |need |looking for )?(to )?(buy |some )?(gas|cooking gas|lpg)( please| where.*| how.*| help)?$/))return {...interest,text:"Is this a household refill or a bulk purchase? We welcome bulk enquiries from plants and wholesalers. We cannot arrange household cylinder refills or confirm a local retail outlet."};
    if(has(/\b(work with you|work with hyson|join you|work together)\b/)&&has(/\b(apply|application|forms?|register)\b/)&&!has(/\b(job|employment|cv|roles?|supplier|truck|gas|vendor|partner|logistic\w*|storage|career\w*)\b/))return {...referral,text:"Do you mean a job or a business proposal? For work as an employee, choose Careers. For business, choose supplier registration, logistics or strategic partnerships on the contact page.",link:"/contact",label:"Choose the right form"};
  }
  if((pricing&&!estimating||base.intent==="price"&&!compare&&!willingToOffer&&!mapInfo&&!buyerHaul&&!mailReceipt&&!productOffer&&!estimating&&!saveReceipt&&!connectionIssue)&&!unitMath&&!learning)return defaults.price;
  if(deliveryNow&&buyerHaul)return defaults.price;
  if(base.intent==='status'&& !docs&&!media&&!willingToOffer&&!seller&&!buyerHaul&&!historicVenture&&!productOffer&&!formingPlant)return base;

  const custom=approved(q,faqs);
  if(custom){
    const next=docs?quality:buyerHaul?haul:buyerWantsGas?interest:productOffer?vendor:willingToOffer?defaults.logistics:media?press:mailReceipt?receipt:seller?vendor:compare||unitMath?toolsRoute:base;
    const link=next.intent==='unknown'?'/contact/general':next.link;
    return {intent:next.intent==='unknown'?'contact':next.intent,text:custom,link,label:link==='/contact/general'?"Ask a follow-up":next.label,source:'faq'};
  }

  if(connectionIssue)return reply("contact","Reconnect and open Follow up on an enquiry in the same tab. Try Recover last receipt from this tab before sending the form again. If no receipt is available, use General enquiries to check whether the submission reached the team.","/contact/supply?followup=1","Check for a receipt");
  if(saveReceipt)return reply("contact","Select Download receipt on the confirmation screen to save a copy on your device. Copy reference saves only the reference. Keep the receipt and its private code secure. To reopen it, use Follow up on an enquiry.","/contact/supply?followup=1","Open a receipt");
  if(historicVenture)return defaults.history;
  if(journey)return baseRoute("Show me the 3D LPG journey","");
  if(estimating)return estimate;
  if(formingPlant&&!willingToOffer&&!seller&&!productOffer&&!unitMath&&!compare&&!docs&&(!isGuide||base.intent==="jobs"))return buyerHaul?haul:interest;
  if(has(/\b(lng|liquefied natural gas|natural gas|cng)\b/) && has(/\b(lpg|cooking gas|liquefied petroleum gas)\b/) && !has(/\b(register|buy|sell|supply|apply|order|shipment|quotation)\b/))return baseRoute("What is the difference between LNG and LPG?","");
  if(has(/\b(origins?|came (about|from|to be)|come (about|from|to be)|founded|founders?|set up|founded by|first begin|began|come into (being|existence)|came into (being|existence)|formed|how did .*start|roots|beginnings|creation of hyson|started out|birth of hyson|early days|back then)\b/) && has(/\b(you|hyson|your|company|business|it|its|organisation|firm)\b/) && !has(/\b(today|still|now|current|currently|start buying|start selling|to register)\b/))return defaults.history;
  if(base.intent==="jobs"&&!media&&!willingToOffer)return base;
  if(media||has(/\b(interview|statement for|film crew|for a story|on the record|press office|news outlet)\b/) && !has(/\b(job|hiring|candidate|career|recruitment)\b/))return press;
  if(has(/\b(after (getting|receiving|i get|i receive|i have) (my |a |the )?(reference|receipt)|follow up|tracking|track|check the status|enquiry status|send a correction|receipt code|receipt reference|find my enquiry|status of my enquiry|recover my receipt)\b/) && !has(/\b(ownership|licence|launch|job status|trading|contract)\b/))return change;
  if(has(/\b(change|correct|update|amend|cancel|revise|resend|wrong|mistake|typo|duplicate|track|check on|status of|follow up|edit|error|lost|forgot|misplaced|already sent|already submitted|no reply|havent heard|not received)\b/) && (queryRequest||prev==="contact"||prev==="price"||has(/\b(already sent|already submitted|entered the wrong|case number|my details|wrong (amount|quantity|location|tonnage|city|state)|hear(d)? (from|back))\b/)))return change;
  if(mailReceipt)return receipt;
  if(has(/\b(after submit\w*|what happens (after|once|next)|what next after|will you (call|contact|email|respond|reply)|how (long|soon) (before|until|will|do)|response time|turnaround|when will (i|we|you) (hear|reply|respond|call)|acknowledg\w*|ref number|confirmation (email|message|mail)|email (confirmation|alert|notification)|get (a |an )?reference|how do i know (it|you)|has my form)\b/)&& !has(/\b(deliver\w*|shipping|loading|order|payment|supply gas)\b/))return receipt;
  if(has(/\b(who (handles|reviews|assesses|reads|looks at|considers|evaluates)|who will (read|review|call)|who is responsible|who will receive)\b/)&& (prev==='partners'||has(/\b(proposals?|investors?|partnerships?|joint ventures?)\b/))){
    return reply("partners","The Hyson team can review a proposal, but I don’t have a verified individual or response deadline to offer. State your organisation, the opportunity and the next step you’d like.","/contact/partnership","Send a partnership proposal");
  }
  if(docs){
    if(isGuide&&!has(/\b(can i get|request|provide|issue|offer|show|load\w*|give me|before)\b/))return reply("terms","A certificate of analysis (CoA) reports test results for a particular product sample or batch. Ask which batch and specification the document covers. A general product description does not establish a particular shipment’s quality.","/contact/supply","Ask about specifications");
    return quality;
  }
  if(has(/\b(bill of lading|waybill|proof of delivery|delivery note|weighbridge|weight ticket|discharge note|loading ticket|shipping documents?)\b/)){
    if(isGuide)return reply("terms","A bill of lading records goods received for carriage. A weighbridge ticket records measured weights, while a delivery note records the handover. Confirm which documents your specific transaction requires.","/business","About bulk supply");
    return reply("supply","Include the paperwork you require and when you expect it in Additional information. The team would need to confirm the document terms for any particular load.","/contact/supply","Ask about documentation");
  }
  if(has(/\b(12 5 kg|6 kg|3 kg|5 kg|cylinder\w*|refill my|for my house|for (the |my )?kitchen|home use|for the house|domestic refill|my cooker)\b/)&&!has(/\b(bulk|plant|supplier|wholesale|distributor|safety|factory|transport|lorry|filling|business|firewood|charcoal|emissions?)\b/)&&!isGuide)return domestic;
  if(unitMath)return calculatorUnits;
  if(compare&&!pricing)return toolsRoute;
  if(has(/\b(demurrage|laytime)\b/) && isGuide)return glossary("Laytime is the agreed time for loading or discharge under a shipping contract. Demurrage is a charge that may apply when that time is exceeded. Check the actual agreement to see which delays count.","storage-and-throughput","Explore terminal operations");
  if(has(/\b(bobtails?|road tanker|bridger\w*|skid|gas skid|coaster|mother vessel|daughter vessel)\b/)&&isGuide&&!hasOffer)return reply("terms","A bobtail is a smaller LPG delivery truck. A larger road tanker can move bulk loads between depots and filling plants. A skid is a packaged installation, while a coastal vessel carries product between ports.","/journey","Explore the supply chain");
  if(has(/\b(offtake|offtaker|throughput|ex depot|ex plant|loading window)\b/)&&isGuide&&base.intent==='terms'&&!storageOffer)return base;
  if(joint)return defaults.partners;
  if(productOffer)return vendor;
  if(willingToOffer&&storageOffer&&!freightOffer)return depot;
  if(willingToOffer)return defaults.logistics;
  if(shippingFee)return reply("supply","Ask for a breakdown. An ex-depot price generally excludes onward transport, while a delivered price should specify the destination and included freight. Select Delivery to site or Collection and request any extra charges in writing.","/contact/supply","Discuss transport costs");
  if(truck&&has(/\b(form|apply|where to go|which (one|page|route|option)|contact form|type of enquiry)\b/) && !buyerHaul&&!willingToOffer&&!has(/\b(register|registration|sign up|partner|contractor|transporter|haulier|provide|offer|fleet|business|service provider)\b/)){
    if(prev==="logistics")return defaults.logistics;
    return reply("contact","Are you buying LPG with transport, or offering trucks to Hyson? Buyers can choose Delivery to site in a bulk enquiry. Carriers should use logistics registration.","/partners","Choose a role");
  }
  if(buyerHaul)return knownLocation&&has(/\b(areas?|map|coverage|where|do you deliver|can you deliver|which states|delivery to)\b/)?coverage:haul;
  if(buyerWantsGas)return interest;
  if(seller&&!has(/\b(speak to|proposal for (a |an )?(partnership|joint venture)|strategic partnership|invest\w*|project|business idea|bank|joint venture|send (a |my |an )?(enquiry|email|message|question|request)|offer a partnership)\b/) && has(/\b(lpg|product\w*|vendor|supplier|produce\w*|refinery|vendor|gas|butane|supply you|supply hyson)\b/))return vendor;
  if(has(/\b(letters? of intent|letter of interest|financing partner|due diligence|bank facility|bank (wants|intends|seeks|can)|joint venture|institutional investor|investor relations|equity partner|investment proposal|strategic alliance|invest in)\b/))return defaults.partners;
  if(has(/\b(clean(er)? (fuel\w*|cooking|energy)|cooking fuels?|household energy|household fuels?|cooking access|clean cook\w*)\b/) && (knownLocation || has(/\b(states?|areas?|regions?|north\w*|south\w*|by location|where|dhs|map|atlas)\b/)))return reading;
  if(mapInfo)return reading;
  if(has(/\b(map|atlas|fuel use by state|state comparison)\b/)&&!deliveryNow&&!pricing)return defaults.markets;
  if((buyer||prev==='contact') && short&&has(/\b(when|where|who|which|what)\b.*\b(reply|respond|call back|hear back|emailed|reply)\b/))return receipt;
  if(minimum)
    return reply("price","I don’t have a confirmed minimum order. Give the requested quantity per load and purchase frequency, even for a small bulk requirement. The team would need to check feasibility.","/contact/supply","Ask about quantities");
  if(has(/\b(approved by|regulated by|registered with|official partner|past contracts?|existing customers|official website)\b/) && has(/\b(you|hyson|your)\b/))return defaults.status;
  if(context?.link==="/calculator"&&has(/\b(enquiry|submit|supply form|send these|transfer)\b/))return interest;
  if(has(/\b(enquiry form|supply request|fill the form|fill it in|fill in|copy (it|that|this|those)|use those details|transfer (the|my|these)|take (it|me|that) (to|there)|what do you need from me|send (an? |my )?(enquiry|message)|where do i submit|where can i send|where should i submit|how (do|can) i send|where do i send|how do (i|we) proceed|where do (i|we) start|how to proceed|what are the next steps|what next|how can i do that|can i register|where to apply|can we register|where (do|can) (i|we) register|how do (i|we) apply|send me the link|how to get started|which form|sign up|yes please|show me how|what details|what documents|what paperwork|where do (we|i) go|where do i (apply|send it)|next steps?)\b/) && short && !has(/\b(media|cv|jobs?|hiring|register as|safety|who owns|confirm|order|guarantee|price|where is (your|the) office)\b/)){
    const next=usefulFollowUp(prev,context);
    if(next)return next;
  }
  if(prev==='logistics'&&short&&has(/\b(them|these|the (truck|trucks|tankers)|register|details|proposal|form|apply|submit)\b/))return defaults.logistics;
  if(prev==='partners' && short&&has(/\b(them|proposal|submit|what else|which page|details)\b/))return usefulFollowUp(prev,context)??defaults.partners;
  if(prev==='markets'&&(knownLocation||has(/\b(where|other states|compare)\b/))&&!buyerHaul&&!isQty&&!deliveryNow&&!has(/\b(buy|enquir\w*|register|cost|price)\b/))return defaults.markets;
  if(has(/\b(working with|work with|your partner|become a partner|partnering|strategic partnership|distributor|other partnership|service provider)\b/) && !isQty && base.intent!=="partners" && base.intent!=="logistics")return referral;
  if(has(/\b(filling plant|gas plant|truckload|take that on|how can i buy|bulk buyer|bulk load|purchase request|buy (gas|lpg)|order form|my station|my plant|a load|tonnes? (a|per|every|of|each)|need gas|need lpg)\b/)||isQty||buyer){
    if(base.intent==="terms"&&has(/\b(convert|kg in|in kg|litres?|whats|difference|definition|how many|explain|mean\w*|what is)\b/))return base;
    if(base.intent==="price"||base.intent==="status"||base.intent==="history"||base.intent==="sustainability"||base.intent==="jobs")return base;
    if(isQty&& !isGuide&&!has(/\b(litres?|convert|in kg|how many|how much|hire|sell|register as|buy from us|stock)\b/))return interest;
    if(buyer&&short&&(knownLocation||cfg.frequency||cfg.arrangement||/^(for |yes |to |also |instead |actually )?(\d+|please|that|same|thanks|more)( |$)/.test(s)))return interest;
    if(base.intent==='supply'||has(/\b(truckloads?|loads? of (gas|lpg)|a load|bulk load|take that on|need (a |one |two )?(truck|load)|need gas|need lpg)\b/))return interest;
  }
  if(/^(enquir(y|ies)|need help|join|interested|how do i start|can i register|how do i register|registration|help me|gas business|can you help me|lpg business)$/.test(raw))return referral;
  if(has(/\b(faq|frequently asked|what questions)\b/))return reply("contact","Our business page includes buyer questions. If you cannot find an answer, send the team a general enquiry.","/business","Read buyer questions");
  return base;
}

export function answer(q:string, previousIntent:string, faqs:FAQ[]=[],context?:Context):Reply{
  if(!q.trim()||q.length>1800)return defaults.unknown;
  const result=respond(q,previousIntent,faqs,context);
  if(!["/contact/supply","/calculator"].includes(result.link)||hasPersonal(q))return result;
  const canCarry=!!context&&["/contact/supply","/calculator"].includes(context.link)&&!/\b(new enquiry|new request|clear|reset|start over|separate enquiry|different order)\b/i.test(q);
  const data=safeDetails(result.link,collectDraft(q,canCarry?context?.draft:{}));
  if(result===estimate)delete data.tonnes;
  return Object.keys(data).length?{...result,draft:data}:result;
}
