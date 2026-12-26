import assert from 'node:assert/strict'
import {compare,summary,example,validLoad,clearQuote} from '../app/costs.ts'
import {whereIn,placeQuery,data} from '../app/places.ts'
import {historyPrices} from '../app/historical.ts'
import {searchSite} from '../app/search.ts'
import {readFileSync} from 'node:fs'
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
eq(compare(example),{kg:20000,freight:400000,transport:20,collection:20400000,delivery:20500000,allIn:1020,difference:100000,unit:5,breakEven:500000})
eq(compare({...example,tonnes:"15"}).difference,-25000)
eq(compare({...example,tonnes:"15",distance:"375",rate:"1000"},true).difference,0)
eq(compare({...example,extra:"100000"}).difference,0)
eq(compare({...example,freight:"0",delivered:"999"}).difference,-20000)
eq(compare({...example,tonnes:"0.001",freight:"0",delivered:"1000.01"}).difference,0.01)
eq(compare({...example,tonnes:"0.001",freight:"0",delivered:"1000.01"}).kg,1)
eq(compare(clearQuote),null)
eq(compare(example,true),null)
for(const tonnes of ['-25','1e3','', '0','2.9999','1,000','Infinity','1000000','<bad>']){
 eq(validLoad(tonnes),false)
 eq(compare({...example,tonnes}),null)
}
for(const k of ['depot','extra','freight','delivered'])for(const val of ['','-1','0.0005','abc'])eq(compare({...example,[k]:val}),null)
for(const k of ['distance','rate'])for(const val of ['0','-1','NaN',''])eq(compare({...example,distance:'100',rate:'2000',[k]:val},true),null)
eq(summary(example,false,'Abuja',true).includes('100,000.00 less'),true)
eq(summary(clearQuote,false),'')
const paths={'buy LPG':'contact/supply','bulk':'contact/supply','quote':'contact/supply','haulage':'contact/supply','delivery':'contact/supply','supplier':'contact/supplier','vendor':'contact/supplier','Abuja':'markets?state=FCT&city=Abuja','Abuja quote':'contact/supply?state=FCT&city=Abuja', 'Price for Port Harcourt':'contact/supply?state=Rivers&city=Port+Harcourt','Haulier':'contact/logistics','history of HYSON':'heritage', 'calculator':'calculator', 'compare quotes':'calculator', 'LPG tanker for hire':'contact/logistics','careers':'careers','map':'markets','journalist':'contact/media', '3D':'journey','Vitol':'heritage','Nigerian LNG':'','admin':''}
for(const [q,path] of Object.entries(paths))eq(searchSite(q,{admin:['Owner','admin','','']},[]).actions[0]?.path||'',path)
eq(searchSite('haulage',{},[]).actions[1].path,'contact/logistics')
const features=JSON.parse(readFileSync('public/experience/states.json','utf8'))
eq(features.length,37)
eq(data.length,37)
eq(Object.keys(historyPrices).length,36)
eq(historyPrices.Kebbi,undefined)
for(const v of data){
 eq(features.filter(d=>v.name===d.name).length,1)
 eq(whereIn(v.capital).state,v.name)
 eq(placeQuery(v.name,v.capital).get("state"),v.name)
 eq(v.share>=0&&v.share<=100&&v.solids>=0&&v.solids<=100,true)
 if(v.name!=="Kebbi")eq(historyPrices[v.name].every(v=>v>0),true)
}
console.log(checks+' calculator, search and market assertions passed')
