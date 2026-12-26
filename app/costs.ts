export type Quote={tonnes:string,depot:string,freight:string,extra:string,delivered:string,distance:string,rate:string}
export const example:Quote={tonnes:'20',depot:'1000',freight:'400000',extra:'0',delivered:'1025',distance:'',rate:''}
export const clearQuote:Quote={tonnes:'',depot:'',freight:'',extra:'0',delivered:'',distance:'',rate:''}
export function validLoad(s:string){return /^\d{1,6}(?:\.\d{1,3})?$/.test(s)&&Number(s)>0}
const money=(s:string,free=false)=>/^\d{1,9}(?:\.\d{1,2})?$/.test(s)&&(free||Number(s)>0)
export function compare(q:Quote,byKm=false){
 if(!validLoad(q.tonnes)||!money(q.depot)||!money(q.delivered)||!money(q.extra,true))return null
 if(byKm?(!money(q.distance)||!money(q.rate)||+q.distance>50000):!money(q.freight,true))return null
 const kg=Math.round(+q.tonnes*1000)
 const kobo=(v:string)=>Math.round(Number(v)*100)
 const freight=byKm?Math.round(kobo(q.distance)*kobo(q.rate)/100):kobo(q.freight)
 const collection=kg*kobo(q.depot)+freight+kobo(q.extra),delivery=kg*kobo(q.delivered)
 if(![collection,delivery,freight].every(Number.isSafeInteger))return null
 return {kg,freight:freight/100,transport:freight/100/kg,collection:collection/100,delivery:delivery/100,allIn:collection/100/kg,difference:(delivery-collection)/100,unit:(delivery-collection)/kg/100,breakEven:(delivery-kg*kobo(q.depot)-kobo(q.extra))/100}
}
export const naira=(n:number)=>'₦'+n.toLocaleString('en-NG',{maximumFractionDigits:2,minimumFractionDigits:2})
export function summary(q:Quote,km:boolean,destination='',isExample=false){
 const a=compare(q,km)
 if(!a)return ''
 return ['HYSON    /    LPG cost comparison','Planning only. This is not an offer or a reservation.',isExample?'Based on fictional example figures.':'Based on calculator inputs. Verify all figures with your suppliers.',
 '','Destination: '+(destination||'Unspecified'),'Load: '+q.tonnes+' metric tonnes ('+a.kg+' kg)','Depot price: '+naira(+q.depot)+'/kg',km?'Billable distance: '+q.distance+' km at '+naira(+q.rate)+'/km':'Flat freight charge',
 'Haulage: '+naira(a.freight)+' ('+naira(a.transport)+'/kg)','Other collection fees: '+naira(+q.extra),
 'Collection at destination: '+naira(a.allIn)+'/kg    '+naira(a.collection),'Delivered offer: '+naira(+q.delivered)+'/kg    '+naira(a.delivery),'',
 a.difference===0?'Both offers cost the same.':(a.difference>0?'Collection':'Delivery')+' costs '+naira(Math.abs(a.difference))+' less for this load.',
 'Unit prices rounded to two decimals. Compare like products, fees, taxes, destinations and validity periods.'].join('\n')
}
