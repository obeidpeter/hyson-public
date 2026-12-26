// Only visitor-facing proposals belong here.
export type PillarId='trading'|'power'|'verify'|'chain'|'iq'
export type Stop=[string,string]
export type Pillar={
 id:PillarId, name:string,short:string,purpose:string,desc:string,alt:string,hero:string,
 model:string,heading:string,intro:string,stops:[Stop,Stop,Stop],
 example:string,question:string,scenarios:[string,string,string][],
 condition:string,steps:Stop[],more:[string,string]
}
export const pillars:Pillar[]=[
 {
  id:'trading',name:'Hyson Energy Trading',short:'Trading',purpose:'Moving bulk LPG to filling plants',
  desc:'A return to bulk LPG trading would start with one truck, a confirmed buyer and a clear record of the gas delivered.',
  alt:'a pressurised LPG tanker on a palm-lined road at sunrise',hero:'a coastal gas carrier alongside a terminal at dusk',
  model:'Tanker and weighbridge',heading:'What makes a delivery complete?',intro:'Follow a proposed delivery from a Nigerian loading plant to a wholesale buyer. Each handover would leave a record for both sides.',
  stops:[
   ['Match the load','Before sending a truck, the team would confirm the buyer, destination, receiving window and terms. A second inland supply point could help if a long queue delays loading.'],
   ['Record the quantity','The starting unit in the plan is a 20-tonne load of liquefied petroleum gas (LPG). The loading ticket, vehicle identity and seal number would travel with the order.'],
   ['Check the handover','The team would compare the weighbridge ticket, seal record and signed discharge receipt. If the figures disagree, Hyson Verify would keep the case open for review.']
  ],
  example:'Supply routes',question:'How would the gas reach a buyer?',
  scenarios:[
   ['By road','A filling plant needs its next load.','The proposed first route is direct collection from an approved refinery or inland gas plant. Hyson would compare loading delays, freight and depot charges before choosing a source.'],
   ['By sea','Several buyers need regular supply.','With written storage terms at Apapa or Ijora, Hyson could share a coastal cargo with other buyers. The team would compare the cost of handling and storing gas against the established road route.'],
   ['For industry','A factory needs propane.','A later phase could supply factories and the backup generators on Hyson Power sites. Each customer would need a product specification, a delivery plan and a separate commercial agreement.']
  ],
  condition:'Before the first load',steps:[
   ['Clear the way to trade','Confirm company standing, trading permissions and buyer registration with each supplier. Historical contracts would need fresh confirmation.'],
   ['Test the route','The first 90 days would test customer demand, supplier access and the full cost of a delivery, including the time a vehicle spends waiting.'],
   ['Consider larger cargoes','Only proven demand, suitable storage and updated audited accounts would support a move towards shared cargoes and direct producer tenders.']
  ],more:['Compare LPG delivery costs','/calculator']
 },
 {
  id:'power',name:'Hyson Power',short:'Power',purpose:'Local electricity for businesses',
  desc:'A cold room still needs power after sunset. Our proposed mini-grids would combine daytime solar, battery storage and LPG backup for local businesses.',
  alt:'a solar array beside illuminated shops at dusk',hero:'solar panels and energy storage enclosures in a proposed mini-grid',
  model:'Hybrid mini-grid',heading:'Inside a proposed power site',intro:'The plan starts with four local grids. Each site would serve businesses such as mills, cold rooms and workshops, with equipment sized to local demand.',
  stops:[
   ['Solar array','A 250 kWp array would supply daytime loads and charge batteries when production exceeds demand. Across four sites the proposed solar capacity totals 1 MWp.'],
   ['Battery storage','A 500 kWh lithium iron phosphate battery would smooth short dips in sunshine and supply the evening peak. Four sites would provide 2 MWh of storage in total.'],
   ['LPG backup','Two 75 kVA generators would provide about 120 kW of backup per site. A monitored five-tonne LPG tank would help the team plan refills before fuel runs low.']
  ],
  example:'A day at a cold room',question:'What keeps produce cool?',
  scenarios:[
   ['Daylight','The compressors start.','Solar power would serve the daytime load. If output exceeds what the cold room and nearby businesses need, the surplus would charge the battery.'],
   ['Evening','The market closes. The cold room stays on.','As sunlight fades, stored energy would help keep the compressors running. Operators would check the remaining charge against expected demand overnight.'],
   ['Low sunlight','Several cloudy days reduce the reserve.','Generators could supply the shortfall or help with a heavy motor start. The pilot assumes a 75% annual share from solar and storage and 25% from LPG. Weather and usage would determine the actual split.']
  ],
  condition:'Choosing the first sites',steps:[
   ['Measure demand','Assess businesses near each site and obtain commitments from daytime users. The wider concept covers isolated or interconnected grids from 100 kW to 1 MW.'],
   ['Confirm project viability','Each project would need engineering quotations, permissions, a viable tariff and its own financing. The plan requires funding for the period before any connection grant is paid.'],
   ['Check actual performance','A proposed 400–600 prepaid meters at each site would report every 15 minutes. The team would compare demand, outages, fuel use and costs against the design before expanding.']
  ],more:['Compare one site with four','/future#pilot']
 },
 {
  id:'verify',name:'Hyson Verify',short:'Verify',purpose:'Evidence for every delivery and repair',
  desc:'A driver says a delivery is complete. A technician says power is back. Verify would give the people responsible a way to check the evidence.',
  alt:'a field engineer checking a tablet beside a solar array',hero:'a field engineer inspecting a load at a tanker bay',
  model:'Field verification',heading:'From a job to a verified record',intro:'Verify would sit alongside an operator’s existing work-order system. The original job stays there while Verify tracks the evidence needed to close it.',
  stops:[
   ['Desk','A dispatch request, alarm or missed test would become a case assigned to a named person. The proposed desk would aim to start the response clock within five minutes and flag missed acknowledgements.'],
   ['Proof','Field teams could capture time-stamped photos, equipment serial numbers and records offline. AI would help check for missing evidence. A message saying “done” would never be enough.'],
   ['Ledger','The system would time-stamp each evidence pack and preserve earlier entries. Authorised people could see what changed, check the evidence and sign off the record.']
  ],
  example:'Evidence in practice',question:'Can this job be closed?',
  scenarios:[
   ['Delivery','The gas has arrived. The receipt is missing.','The delivery stays open. A weighbridge ticket records the loaded quantity, but the receiving plant still needs to confirm the seal and supply a discharge receipt.'],
   ['Repair','The generator starts again.','A start alone would leave the repair unverified. For this example, the proposed check calls for a ten-minute test under load, with equipment readings and any required human sign-off.'],
   ['Inspection','The equipment number is different.','A time-stamped photo shows a different unit from the one assigned. The desk would flag the mismatch for a person to review and keep both records.']
  ],
  condition:'Where people stay in control',steps:[
   ['Observe first','Each workflow would spend at least two weeks in observation. Only after review could it progress to drafting messages and, with approval, sending routine reminders.'],
   ['Keep equipment read-only','Verify would have no control over equipment. It could never issue hazardous-work permits, rank workers, impose penalties or deduct pay.'],
   ['Test inside Hyson','The first trials would follow Hyson’s own truck deliveries. Power-site repairs could follow. Other operators would only be offered the service after testing shows a clear benefit.']
  ],more:['Read our approach to governance','/governance']
 },
 {
  id:'chain',name:'Hyson Chain',short:'Chain',purpose:'Tracing a naira payment',
  desc:'Customers would pay for electricity in naira. Behind each top-up, Hyson Chain would help operators trace the payment, the meter record and the work it funds.',
  alt:'a customer using a contactless card at a market stall',hero:'a shop owner using her phone beside an electricity meter',
  model:'Payment and metering',heading:'Follow a top-up',intro:'The proposed service would connect familiar payment methods to a record of electricity use. Customers would need no cryptocurrency, digital tokens or special wallet.',
  stops:[
   ['Naira payment','A customer would use a licensed payment provider for a bank transfer, point-of-sale purchase, USSD code or mobile money payment. This model is an illustration and cannot take payments.'],
   ['Smart meter','The operator would match the prepaid credit to a meter. Signed readings at 15-minute intervals could help reconcile what the site generated with what customers used.'],
   ['Project accounts','Records would show how receipts support three obligations. Fuel, verified maintenance and project finance would each be accounted for separately.']
  ],
  example:'Behind the meter',question:'Where would the money go?',
  scenarios:[
   ['Fuel','The meter records backup generation.','The site would set aside the amount attributable to fuel using metered generator output and the agreed supply terms. A record of that allocation would accompany the next LPG delivery.'],
   ['Maintenance','A contractor reports a completed repair.','The maintenance payment would depend on the agreed uptime checks and a closed evidence pack from Hyson Verify. Missing proof would hold the case for review.'],
   ['Project finance','A scheduled payment falls due.','The project company would reserve funds for agreed debt payments and account for any permitted distributions. The actual amounts would depend on signed project terms.']
  ],
  condition:'When a shared record would help',steps:[
   ['Start with ordinary banking','The first test is whether licensed naira payment services already support the required reconciliation and allocation. If they do, the project could use them on their own.'],
   ['Test local energy trading','If more capability is needed and regulators permit it, Solana could record meter intervals and local sales of surplus rooftop solar power within approved tariff limits.'],
   ['Make records auditable','The design considers recording daily summaries of settlement and maintenance evidence on Ethereum. Renewable certificates, carbon credits or climate finance would require independent verification and approval.']
  ],more:['See how Verify checks the work','/future/verify']
 },
 {
  id:'iq',name:'Hyson IQ',short:'IQ',purpose:'Forecasting demand and spotting faults',
  desc:'When is it worth waiting at a depot? How much battery power should a site keep for tonight? Hyson IQ would use operating data to help people make those decisions.',
  alt:'an energy analyst comparing two curves on a monitor',hero:'an energy control room with operators reviewing monitors',
  model:'Energy intelligence desk',heading:'Three decisions on one desk',intro:'The proposed AI service would combine trading data, local weather and records from the field. These displays illustrate how it could work. They contain no live market or equipment data.',
  stops:[
   ['Fuel logistics','Compare depot prices, verified queue times, freight and demand from filling plants. A cheaper loading price may cost more if a truck spends days waiting.'],
   ['Power forecast','Compare sunlight forecasts with 15-minute demand records, battery health and delivered fuel costs. IQ would recommend a reserve for the evening and times when backup might be needed.'],
   ['Fault detection','An unexpected fall in tank pressure, a change in inverter output or an unusual meter reading could open an inspection in Verify. The alert would ask a person to investigate.']
  ],
  example:'An operator’s choices',question:'What changes the decision?',
  scenarios:[
   ['A longer queue','The least expensive depot slows down.','IQ would compare recent driver check-ins with the buyer’s delivery window. A dispatcher could weigh the cost of waiting against loading at a second approved source.'],
   ['A cloudy day','The evening peak is approaching.','With less sunlight forecast, IQ could suggest keeping more charge in reserve. It could also identify daytime work that a customer might move to a sunnier period. An operator would decide.'],
   ['An anomaly','A site’s readings no longer agree.','IQ could send the affected asset and relevant readings to Verify. A technician would check the equipment and supply evidence before anyone drew a conclusion.']
  ],
  condition:'Earning trust in the data',steps:[
   ['Start with internal decisions','The plan begins with trading and transport, followed by power when site data is available. People would approve consequential purchases, price changes and operational decisions.'],
   ['Keep records separate','The proposed service would run in Nigeria. Each customer’s records would stay separate. Inclusion in anonymised benchmarks would require explicit written permission.'],
   ['Validate before expanding','After internal checks, a dashboard and an application programming interface (API) could serve operators, manufacturers and lenders. This proposed product is separate from the Ask Hyson website guide.']
  ],more:['Explore the power pilot','/future/power']
 }
]
export function findPillar(path:string){return pillars.find(p=>'future/'+p.id===path)}

