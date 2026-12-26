'use client'
import {useState,useEffect,useRef,lazy,Suspense} from 'react'
import {ChevronDown,ChevronLeft,ChevronRight,Search,Menu,X,Globe2,Plus,Minus,Mail,Mouse,MoveDown,Copy,Check,Ship,MapPinned,BookOpen,MessagesSquare,Handshake,Truck,Factory,BriefcaseBusiness,Newspaper} from 'lucide-react'
import {pages,categories} from './pages'
import {articles} from './articles'
import Chat from './Chat'
import {Company,Policy,Reading} from './Stories'
import {searchSite} from './search'
const Calculator=lazy(()=>import('./Calculator'))
const Atlas=lazy(()=>import('./Atlas').then(m=>({default:m.Atlas})))
const Vessel=lazy(()=>import('./Vessel').then(m=>({default:m.Vessel})))
const Enquiry=lazy(()=>import('./Desk').then(m=>({default:m.Enquiry})))
const Admin=lazy(()=>import('./Desk').then(m=>({default:m.Admin})))
type Story=typeof articles[number]
export type CMS={posts:Story[],jobs:{title:string,body:string}[],faqs:{title:string,body:string}[],intro:string,contact:string}
const empty:CMS={posts:[],jobs:[],faqs:[],intro:'',contact:''}
const nav:[string,string[]][]=[['Company',['about','heritage','governance','careers']],['What we do',['business','calculator','journey']],['Our future',['future']],['Markets',['markets']],['Partners',['partners']],['Sustainability',['sustainability']],['Insights',['insights']]]
function Logo(){return <a href="/" className="logo"><img alt="Hyson home" width="222" height="48" src="/brand/hyson-white.svg"/></a>}
function Navigation({path,stories}:{path:string,stories:Story[]}){
 const [menu,setMenu]=useState(''),[query,setQuery]=useState(''),[solid,setSolid]=useState(false)
 const modal=useRef<HTMLDialogElement>(null),head=useRef<HTMLElement>(null)
 useEffect(()=>{
  function close(e:KeyboardEvent){if(e.key==='Escape')setMenu('')}
  function away(e:Event){if(!head.current?.contains(e.target as Node))setMenu('')}
  function scroll(){setSolid(window.scrollY>40)}
  scroll();document.addEventListener('keydown',close);document.addEventListener('pointerdown',away);document.addEventListener('focusin',away);window.addEventListener('scroll',scroll)
  return ()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',away);document.removeEventListener('focusin',away);window.removeEventListener('scroll',scroll)}
 },[])
 const {actions,reading}=searchSite(query,pages,stories)
 const group=(title:string,items:typeof actions)=>items.length>0&&<section><h2>{title}</h2>{items.map(x=><a key={x.path} href={'/'+x.path}>{x.label}<small>{x.caption}</small></a>)}</section>
  const links=(s:string[])=>s.map(k=><a key={k} href={'/'+k} aria-current={k===path?'page':undefined}>{k==='markets'?'Markets':k==='sustainability'?'Sustainability':pages[k][0]}</a>)
 return <><a className="skip" href="#main">Skip to content</a>
 <header ref={head} className={'top '+(path?'inner ':'')+((solid||menu||path==='admin'||path.startsWith('contact/'))?'solid':'')}>
 <div className="topin wrap"><Logo/><nav aria-label="Main">{nav.map(([title,items])=>items.length===1?<a key={title} href={'/'+items[0]} aria-current={path.split('/')[0]===items[0]?'page':undefined}>{title}</a>:<div key={title} className="drop"><button onClick={()=>setMenu(menu===title?'':title)} aria-expanded={title===menu}>{title}<ChevronDown size={15}/></button>{menu===title&&<div className="submenu">{links(items)}</div>}</div>)}</nav>
 <div className="tools"><button aria-label="Search website" className="iconbtn" onClick={()=>{setMenu('');modal.current?.showModal()}}><Search size={22} strokeWidth={1.7}/></button><a className="touch" href="/contact">Get in touch</a><button className="iconbtn menutoggle" aria-label="Menu" aria-expanded={menu==='mobile'} onClick={()=>setMenu(menu==='mobile'?'':'mobile')}>{menu==='mobile'?<X/>:<Menu/>}</button></div></div>
 {menu==='mobile'&&<nav className="mobnav" aria-label="Mobile">{links([...nav.flatMap(n=>n[1]),'contact','contact/supply'])}</nav>}
 </header>
 <dialog ref={modal} className="find" aria-label="Search Hyson" onClick={e=>{if(e.target===e.currentTarget||(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.target instanceof Element&&e.target.closest('a[href]')))e.currentTarget.close()}}><div className="findbox"><div className="line"><Search/><input type="search" placeholder="Search Hyson" aria-label="Search Hyson" maxLength={100} value={query} onChange={e=>{setQuery(e.target.value);modal.current?.querySelector(".results")?.scrollTo(0,0)}} onKeyDown={e=>{if(e.key==="Enter")modal.current?.querySelector<HTMLAnchorElement>(".results a")?.click()}}/><button className="iconbtn" aria-label="Close search" onClick={()=>modal.current?.close()}><X/></button></div><div className="results"><span className="sr" role="status">{actions.length+reading.length} {actions.length+reading.length===1?'result':'results'}</span>{!actions.length&&!reading.length&&<p>No matches. Try “quote”, “Abuja” or “careers”.</p>}{group('Actions',actions)}{group('Read more',reading)}</div></div></dialog></>
}
const slides=[
 ['Energy in','motion','Hyson is preparing to return to Nigeria’s bulk LPG trade. Tell us where your plant needs gas, how much and when.','voyage','Discuss bulk supply','contact/supply','Offer services','partners','An LPG carrier moving through deep blue water'],
 ['A Nigerian','legacy','Explore the history of Hyson, one of the first six off-takers in Nigeria’s domestic LPG programme.','archive','Our heritage','heritage','Who we are','about','An illustration of a harbour in the 1980s'],
 ['Across','Nigeria','Explore the differences in cooking fuel use across Nigeria, from coastal cities to inland markets.','land','Explore markets','markets','The LPG journey','journey','Waterways winding through mangroves']
]
function Hero(){
 const [i,set]=useState(0),start=useRef(0)
 const [a,b,copy,pic,label,url,second,to,alt]=slides[i]
 return <section aria-label="Featured stories" aria-roledescription="carousel" className="hero" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=start.current-e.changedTouches[0].clientX;if(Math.abs(dx)>75)set((i+(dx>0?1:2))%3)}}>
 <div key={pic} className={'backdrop s'+i}><img src={'/'+pic+'.webp'} fetchPriority="high" alt={alt}/></div>
 <div className="wrap stage"><div className="heroText" key={a} aria-live="polite"><h1>{a}<br/>{b}<span>.</span></h1><p>{copy}</p>
 <div className="actions"><a className="pill warm" href={'/'+url}>{label}</a><a className="pill ghost" href={'/'+to}>{second}</a></div>{i===0&&<small className="promise">An enquiry starts a conversation. It doesn’t reserve stock.</small>}</div>
 <div className="controllers"><button aria-label="Previous story" onClick={()=>set((i+2)%3)}><ChevronLeft/></button><button aria-label="Next story" onClick={()=>set((i+1)%3)}><ChevronRight/></button><div className="counter">0{i+1}<span><b style={{left:i*100/3+'%'}}/></span><em>03</em></div></div>
 <a className="scrollcue" href="#intro"><Mouse size={21} strokeWidth={1.4}/>Scroll to explore</a>
 </div></section>
}
function Cards({items}:{items:Story[]}){return <div className="cards">{items.map(a=><a key={a.slug} href={'/insights/'+a.slug}><div><img alt="" src={a.image||'/port.webp'} loading="lazy"/></div><small>{a.category}</small><h3>{a.title}</h3></a>)}</div>}
function Home({stories}:{stories:Story[]}){return <><Hero/>
 <section className="wrap quick" id="intro" aria-label="Commercial enquiries">
 <a href="/contact/supply"><Factory/><div><h2>Buy bulk LPG</h2><p>Request collection or delivery</p></div></a>
 <a href="/contact/supplier"><Handshake/><div><h2>Supply LPG</h2><p>Introduce your product</p></div></a>
 <a href="/contact/logistics"><Truck/><div><h2>Offer logistics</h2><p>Transport, terminals and storage</p></div></a>
 </section>
 <section className="shore"><img src="/road.webp" alt="Illustration of a road tanker on its way to a filling plant" loading="lazy"/><div><div className="tag">The buyer’s guide</div><h2>From the coast to the filling plant<span>.</span></h2><p>Who arranges the truck? Which fees are included? See how a load reaches your plant and compare two offers on the same terms.</p>
 <div className="actions"><a className="pill warm" href="/calculator">Compare costs</a><a className="textlink" href="/journey?stage=road">Follow a load in 3D</a></div></div></section>
 <section className="wrap roots"><div><div className="tag">Our heritage</div><h2>One of the first six<span>.</span></h2><p>Hyson began in 1988. In 2007 it became one of the six original off-takers in Nigeria LNG’s domestic cooking gas programme.</p><div className="actions chapter-links"><a className="textlink" href="/heritage?year=2007">Explore the 2007 milestone</a><a className="textlink" href="/future">The future of Hyson</a></div></div><figure><img src="/archive.webp" alt="Illustrated maritime scene" loading="lazy"/><figcaption>Artist’s impression of coastal trade</figcaption></figure></section>
 <a href="/markets" className="wrap map-ad"><div className="tag">Nigeria’s energy map</div><h2>36 states and the FCT<span>.</span></h2><p>Compare cooking fuels, refill prices and trade routes.</p><span className="textlink">Explore the map</span></a>
  <section className="wrap section"><div className="between"><h2>Latest insights<span>.</span></h2><a className="textlink" href="/insights">All insights</a></div><Cards items={stories.slice(0,3)}/></section></>}
function Foot({path}:{path:string}){
 return <>{!path.startsWith('contact')&&path!=='admin'&&<div className="outro"><div className="wrap between"><h2>Let’s talk<span>.</span></h2><div className="actions"><a className="pill warm" href="/contact/supply">Discuss LPG supply</a><a className="pill ghost" href="/partners">Partner with us</a></div></div></div>}
 <footer><div className="wrap"><div className="footgrid"><Logo/>{[['Company','about','heritage','future','careers','governance'],['Business','business','calculator','journey','markets','sustainability'],['Connect','partners','contact','contact/supply','contact/supplier','contact/logistics','insights']].map(([label,...keys])=><div key={label}><strong>{label}</strong>{keys.map(k=><a key={k} href={'/'+k}>{k==='markets'?'Markets':k==='sustainability'?'Sustainability':pages[k][0]}</a>)}</div>)}</div>
 <div className="footmeta"><span>© 2026 HYSON</span><a href="/privacy">Privacy & cookies</a><a href="/terms">Terms of use</a><a href="/accessibility">Accessibility</a><a href="/admin">Owner access</a></div><p className="fine">Imagery and 3D scenes are illustrations. They do not depict verified Hyson assets or personnel.</p></div></footer></>
}
function Insights({items}:{items:Story[]}){
 const [q,search]=useState(''),[sel,choose]=useState('')
 const selected=items.filter(a=>(!sel||a.category===sel)&&(a.body+' '+a.title+' '+a.category).toLowerCase().includes(q.toLowerCase().trim()))
 return <section className="wrap section"><div className="filters"><label><Search size={20}/><input aria-label="Search insights" placeholder="Search insights" value={q} onChange={e=>search(e.target.value)}/></label><label><select aria-label="Filter by category" value={sel} onChange={e=>choose(e.target.value)}><option value="">All categories</option>{Array.from(new Set(items.map(a=>a.category))).map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={18}/></label></div>
 {selected.length?<Cards items={selected}/>:<p>No stories match. <button className="textlink" onClick={()=>{choose('');search('')}}>Clear filters</button></p>}</section>
}
const paths=[
 ['supply','Tell us where, when and how much LPG you need.',Factory],
 ['supplier','Introduce the products or services you can provide.',Handshake],
 ['logistics','Offer road haulage, marine, terminal or storage services.',Truck],
 ['partnership','Discuss investment, industry or institutional cooperation.',Globe2],
 ['careers','Tell us about your experience and career interests.',BriefcaseBusiness],
 ['media','Contact us for a story or interview.',Newspaper],
 ['general','Ask a question or make a privacy request.',Mail]
] as const
function Content({path,cms,stories,ready}:{path:string,cms:CMS,stories:Story[],ready:boolean}){
 const [category,key]=path.split('/')
 if(!path)return <Home stories={stories}/>
 if(category==='admin')return <div className="below"><Admin/></div>
 if(category==='contact'&&key)return <div className="below"><Enquiry kind={key}/></div>
 const story=category==='insights'&&key?stories.find(a=>a.slug===key):undefined
 if(category==='insights'&&key&&!story)return <div className="wrap section"><h1>{ready?'Story unavailable':'Loading story…'}</h1><a href="/insights">Browse all insights</a></div>
 const [title,desc,pic,tag]=story?[story.title,'',story.image?.slice(1,-5)||'port',story.category]:pages[path]
 const lean=['markets','journey','calculator'].includes(path)
 return <><div className={'mast '+(!pic?'flat ':'')+(lean?'lean ':'')+(story?'story':'')}>{pic&&<img alt="" src={'/'+pic+'.webp'}/>}<div className="wrap"><div className="tag">{story?<a href="/insights">Insights &nbsp; / &nbsp; {tag}</a>:tag}</div><h1>{title}<span>.</span></h1>{desc&&<p>{desc}</p>}{path==='business'&&<a className="pill warm" href="/contact/supply">Discuss LPG supply</a>}</div></div>
 {category==='insights'?story?<><Reading article={story}/><section className="wrap section"><h2>More insights</h2><Cards items={stories.filter(x=>x.slug!==key).slice(0,3)}/></section></>:<Insights items={stories}/>:path==='calculator'?<Calculator/>:path==='markets'?<Atlas/>:path==='journey'?<Vessel/>:['privacy','terms','accessibility'].includes(path)?<Policy page={path}/>:['partners','contact'].includes(path)?<div className="wrap section choices">{paths.slice(0,path==='partners'?4:7).map(([k,t,Icon])=><a href={'/contact/'+k} key={k}><Icon size={27} strokeWidth={1.6}/><div><h3>{categories[k]}</h3><p>{t}</p></div><ChevronRight/></a>)}{cms.contact&&<a href={'mailto:'+cms.contact}><Mail/>{cms.contact}</a>}</div>:<Company page={path} cms={cms}/>}</>
}
export default function Site({path,children}:{path:string,children?:React.ReactNode}){
 const [cms,update]=useState<CMS>(empty),[ready,set]=useState(false)
 useEffect(()=>{fetch('/api/desk?public=1').then(r=>r.ok?r.json() as Promise<CMS>:empty).then(data=>update({...empty,...data})).catch(()=>{}).finally(()=>set(true))},[])
 const stories=[...cms.posts.filter(x=>articles.every(a=>a.slug!==x.slug)).map(x=>({...x,image:x.image||'/trade.webp',sources:x.sources||[]})),...articles.map(a=>({...a,...cms.posts.find(x=>x.slug===a.slug)}))]
 return <><Navigation path={path} stories={stories}/><main id="main">{children??<Suspense fallback={<div className="section wrap" role="status">Loading…</div>}><Content path={path} cms={cms} stories={stories} ready={ready}/></Suspense>}</main><Foot path={path}/>{path!=='admin'&&<Chat home={!path} faqs={cms.faqs}/>}</>
}
