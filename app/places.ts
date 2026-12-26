export type State = {name:string, capital:string, region:string, share:number, solids:number}
// Nigeria DHS 2024 table 2.4. Percentages refer to household population.
export const rows:[string,string,number,number][] = [
 ["FCT","Abuja",60.5,39.3],["Benue","Makurdi",9.1,90.9],["Kogi","Lokoja",9.9,89.9],["Kwara","Ilorin",25.6,74.3],["Nasarawa","Lafia",22.6,76.9],["Niger","Minna",4.7,95.0],["Plateau","Jos",5.6,94.3],
 ["Adamawa","Yola",1.4,98.5],["Bauchi","Bauchi",3.7,95.7],["Borno","Maiduguri",1.2,98.8],["Gombe","Gombe",6.5,93.5],["Taraba","Jalingo",1.7,98.3],["Yobe","Damaturu",2.5,97.4],
 ["Jigawa","Dutse",1.4,98.5],["Kaduna","Kaduna",7.7,92.2],["Kano","Kano",9.4,90.3],["Katsina","Katsina",3.5,96.4],["Kebbi","Birnin Kebbi",1.2,98.8],["Sokoto","Sokoto",3.8,96.2],["Zamfara","Gusau",2,98],
 ["Abia","Umuahia",42.2,29.2],["Anambra","Awka",44.8,54.5],["Ebonyi","Abakaliki",6.3,93.5],["Enugu","Enugu",27.1,69.7],["Imo","Owerri",38.4,60.3],
 ["Akwa Ibom","Uyo",26.4,71.7],["Bayelsa","Yenagoa",52.2,31.5],["Cross River","Calabar",22,76.7],["Delta","Asaba",64.9,34.1],["Edo","Benin City",63.7,34.1],["Rivers","Port Harcourt",53.1,26],
 ["Ekiti","Ado Ekiti",28.5,71.4],["Lagos","Ikeja",92.2,6.4],["Ogun","Abeokuta",75.2,24.8],["Ondo","Akure",52.7,40.7],["Osun","Osogbo",45,54.6],["Oyo","Ibadan",57.6,41.3]
];
export const regions=["North Central","North East","North West","South East","South South","South West"];
export const data: State[]=rows.map(([name,capital,share,solids],i)=>({name,capital,share,solids,region:regions[i<7?0:i<13?1:i<20?2:i<25?3:i<31?4:5]})).sort((a,b)=>a.name.localeCompare(b.name));

export const towns:Record<string,string>={Aba:"Abia",Onitsha:"Anambra",Nnewi:"Anambra",Warri:"Delta",Sapele:"Delta",Bonny:"Rivers",Onne:"Rivers",Apapa:"Lagos",Lekki:"Lagos",Ikorodu:"Lagos",Ibeju:"Lagos","Tin Can Island":"Lagos",Mararaba:"Nasarawa",Suleja:"Niger",Kubwa:"FCT",Gwagwalada:"FCT",Zaria:"Kaduna",Ota:"Ogun",Sagamu:"Ogun",Eket:"Akwa Ibom"}
export const normal=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]/g,"")
export const stateName=(s:string)=>data.find(d=>normal(d.name)===normal(s)||d.name==="FCT"&&normal(s)==="federalcapitalterritory")?.name||""
export function placeQuery(state:string,city=""){
 const p=new URLSearchParams()
 if(stateName(state))p.set("state",stateName(state))
 if(city&&/^[\p{L} .'-]{2,65}$/u.test(city))p.set('city',city)
 return p
}
export function whereIn(q:string){
 const tokens=' '+q.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' '
 const has=(s:string)=>tokens.includes(' '+s.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ')
 const town=Object.keys(towns).find(has)
 if(town)return {state:towns[town],city:town}
 const d=data.find(d=>has(d.capital)&&d.name!==d.capital)
 if(d)return {state:d.name,city:d.capital}
 const state=data.find(d=>has(d.name))?.name||(has("Federal Capital Territory")?"FCT":"")
 return {state,city:""}
}
