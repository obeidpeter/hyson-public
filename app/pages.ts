import {pillars} from './pillars'
import {articles} from './articles'
export const base="https://hyson.example"
export const pages:Record<string,string[]>={
'':['Energy in motion','Hyson is preparing to return to Nigeria’s bulk LPG trade. We welcome enquiries from filling plants and wholesale buyers.','voyage','HYSON'],
about:['Who we are','Hyson’s next chapter starts with a question for Nigerian filling plant operators. What would make it easier to plan your next delivery?','trade','Company'],
future:['The future of Hyson','How a proposed return to LPG trading in Nigeria could support local electricity generation and three digital services. Explore the pilot and the conditions for expansion.','images/future','Company'],
heritage:['Our heritage','A Nigerian trading story that began in 1988 and became part of the country’s shift towards domestic LPG supply.','archive','Company'],
calculator:['LPG cost calculator','Compare a depot collection with an offer delivered to your plant. Use the same load size and destination for both.','driver','Buyer tools'],
business:['Bulk LPG for filling plants','Tell us how much gas you need, where you need it and when. We’re gathering enquiries as we prepare to return to trading.','road','Commercial focus'],
journey:['The LPG journey','Follow a typical shipment through six interactive scenes, from the gas plant to the kitchen.','voyage','Industry guide'],
markets:['Nigeria’s energy map','Explore cooking fuels, historical refill prices and the infrastructure behind a load of LPG. Select a state to start a comparison.','land','Markets'],
sustainability:['Beyond the first refill','A switch to LPG lasts only if the next cylinder is within reach. Affordability, local availability and safety all matter.','cooking','Sustainability'],
governance:['Safety & governance','The standards we propose for product, people and the commercial decisions that connect them.','safety','Responsibility'],
partners:['Business partners','Introduce your business to Hyson. Choose a route for buyers, producers, transporters or other partners.','driver','Work with us'],
careers:['Careers at Hyson','A team for the whole journey, from a supplier conversation to the paperwork behind each load.','team','People'],
insights:['Energy insights','Field guides and analysis on how LPG is traded, transported and used in Nigeria and beyond.','port','Journal'],
contact:['Get in touch','Choose a subject so your message reaches the right part of the business.','gas','Contact'],
privacy:['Privacy & cookies','How this private site handles your information and the choices you can make.','','Site information'],
terms:['Terms of use','What to expect from the information and enquiry tools on this website.','','Site information'],
accessibility:['Accessibility','Using this website with a keyboard, assistive technology or reduced motion.','','Site information'],
admin:['Owner workspace','Manage website enquiries and editorial content.','','Management']
}
for(const p of pillars)pages['future/'+p.id]=[p.name,p.desc,'images/future-pages/'+p.id,'Our future']
export const categories:Record<string,string>={supply:'Bulk LPG supply',partnership:'Strategic partnerships',supplier:'Supplier registration',logistics:'Logistics partners',careers:'Talent registration',media:'Media enquiries',general:'General enquiries'}
for(const k in categories)pages['contact/'+k]=[categories[k],'Send your details to the Hyson team for review.','','Contact']
for(const a of articles)pages['insights/'+a.slug]=[a.title,a.body.split('\n')[0],a.image.slice(1,-5),a.category]
export function meta(path:string,override?:string[]){
 const [name,description,pic]=override||pages[path]||['Insights','Explore the Hyson journal.','port']
 const url=base+'/'+path,title=path?name+' | HYSON':'HYSON — Energy in motion'
 return {title,description,alternates:{canonical:url},openGraph:{title,description,url,images:[base+'/'+(pic||'voyage')+'.webp'],siteName:'HYSON'},twitter:{card:'summary_large_image',title,description,images:[base+'/'+(pic||'voyage')+'.webp']}}
}
