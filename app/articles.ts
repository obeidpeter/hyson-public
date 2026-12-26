type Article = {
  slug: string
  title: string
  category: string
  date: string
  updated?: string
  body: string
  sources: { title: string; url: string }[]
  image: string
}

const domestic = {
  title: 'Nigeria LNG • Domestic LPG supply',
  url: 'https://www.nlng.com/business/domestic-lpg-supply'
}
const production = {
  title: 'Nigeria LNG • Production plant and storage facilities',
  url: 'https://www.nlng.com/operations/production-plant'
}
const logistics = {
  title: 'US Energy Information Administration • Transporting and storing hydrocarbon gas liquids',
  url: 'https://www.eia.gov/energyexplained/hydrocarbon-gas-liquids/transporting-and-storing-hydrocarbon-gas-liquids.php'
}

export const articles: Article[] = [
  {
    slug: 'bonny-to-filling-plant',
    title: 'How cooking gas travels from Bonny to a filling plant',
    category: 'Supply chain',
    date: '2026-12-26',
    image: '/port.webp',
    body: `An LPG carrier berthing in Lagos can be carrying gas produced in Nigeria. One of the country’s domestic supply routes begins at Bonny Island in Rivers State and follows the coast before turning inland by road.

## The coastal journey

Nigeria LNG began its domestic LPG programme in 2007. Its Bonny plant produces several products, including butane, a form of liquefied petroleum gas widely used for cooking. In 2022, the producer committed its entire butane output to the Nigerian market.

A dedicated ship carries butane to approved receiving terminals. Nigeria LNG identifies Lagos and Rivers as receiving states under this programme. Specialised ships can keep LPG liquid by cooling it, keeping it under pressure or using both methods.

## The handover at the terminal

The producer’s role in this particular programme ends when it hands over the gas to selected buyers at the terminal. These buyers, known as off-takers, arrange onward transport by road tanker to filling plants and retail outlets.

That handover matters to a buyer in Abuja. A ship can arrive on Tuesday while the gas intended for the buyer’s plant still awaits a truck. The most useful update depends on which stage the consignment has reached.

Ask when the truck can load, when it is expected at the plant and who will communicate a change. A vessel arrival date answers a different question.`,
    sources: [domestic, production, logistics]
  },
  {
    slug: 'reading-cooking-gas-prices',
    title: 'What a cylinder refill tells us about LPG prices',
    category: 'Nigerian markets',
    date: '2026-12-26',
    image: '/plant.webp',
    body: `In June 2025, Nigerians paid an average of ₦8,323.95 to refill a 5 kg cylinder and ₦21,010.56 to refill a 12.5 kg cylinder. Which worked out cheaper per kilogram?

## The smaller refill had a slight edge

Dividing each price by its weight gives ₦1,664.79 per kg for the smaller refill and ₦1,680.84 per kg for the larger one. The difference between the two national averages was just over ₦16 per kg.

Location made a much bigger difference that month. The National Bureau of Statistics recorded average 5 kg refill prices of ₦7,100 in Oyo and ₦9,243.38 in Delta, a gap of nearly ₦429 per kg. Those households faced quite different prices for the same quantity of gas.

## What the survey can answer

The bureau gathers prices from households and outlets across Nigeria. A monthly state average gives a filling plant a useful way to compare local retail trends over time. It cannot tell us what two cylinder sizes cost at the same shop on the same morning or why two states differed.

Keep the survey month, location and refill size beside any price you share. For a bulk purchase, request a separate dated quotation covering the quantity, collection point or delivery destination, and the charges included. The figures above are historical retail averages.`,
    sources: [{
      title: 'National Bureau of Statistics • LPG Price Watch, June 2025 report and tables',
      url: 'https://microdata.nigerianstat.gov.ng/index.php/catalog/160'
    }]
  },
  {
    slug: 'the-second-refill',
    title: 'The real test of cleaner cooking is the next refill',
    category: 'Energy access',
    date: '2026-12-26',
    image: '/cooking.webp',
    body: `A family can have an LPG stove in the kitchen and still light a charcoal stove when the cylinder runs out. The distance to a refill point and the cash available on that particular day can decide which fuel cooks supper.

## Two stoves in one household

International statistics on clean cooking typically record the household’s main cooking fuel. Families often use more than one. Researchers call this practice fuel stacking. A survey that records only the main stove can miss meals cooked over a smoky fire.

The World Health Organization classifies LPG as clean for health at the point of use. Replacing a polluting stove with LPG can reduce exposure to household air pollution. LPG still releases carbon dioxide when burned, and the health classification addresses a different question from its climate impact.

## What a filling plant can learn

The International Energy Agency has highlighted the pressure that rising fuel costs put on households in sub-Saharan Africa. A local operator can learn more by tracking how often customers encounter an empty plant and how the cost of a typical refill changes over time.

A short, voluntary question adds useful context. On a day when customers could not get gas, did they travel to another outlet, wait, or use a different fuel? An anonymous tally can reveal gaps that sales totals alone would miss.`,
    sources: [
      { title: 'World Health Organization • Clean household energy policy and programme planning guide', url: 'https://www.who.int/publications/i/item/9789240070202' },
      { title: 'US Energy Information Administration • Carbon dioxide emissions by fuel', url: 'https://www.eia.gov/environment/emissions/co2_vol_mass.php' },
      { title: 'Tracking SDG 7 • Measuring clean cooking access, 2024', url: 'https://cdn.who.int/media/docs/default-source/air-pollution-documents/air-quality-and-health/sdg7-report-2024.pdf#page=142' },
      { title: 'International Energy Agency • Cooking fuel shortages and affordability', url: 'https://www.iea.org/commentaries/energy-crisis-threatens-worlds-most-vulnerable-as-cooking-fuel-shortages-grow' }
    ]
  },
  {
    slug: 'comparing-bulk-lpg-quotes',
    title: 'Two bulk LPG quotes, one delivery point',
    category: 'Buyer guide',
    date: '2026-12-26',
    image: '/driver.webp',
    body: `Imagine a filling plant in Port Harcourt comparing two offers. One seller quotes for collection at a terminal. The other includes delivery to the plant. How much of a difference can the road journey make?

## Put both offers in naira per kilogram

Take an illustrative 20-tonne order. At 1,000 kg per metric tonne, the order contains 20,000 kg. If arranging transport costs an extra ₦400,000, the collection option adds ₦20 per kg before any other charges. These figures illustrate the calculation and carry no indication of current haulage rates.

Ask both suppliers to specify the product, the agreed weight, the destination and the period for which the offer stands. Check whether the quoted amount covers all applicable fees and taxes. Separate out any charges that depend on waiting time and agree who pays them.

## Check the dates and the parties

A loading window tells you when a truck is due to collect gas. The time the plant can expect to receive it is a separate commitment. Ask for both in writing and identify who will contact the plant if the schedule changes.

Nigeria’s midstream and downstream regulator, NMDPRA, publishes categories of licences and permits and provides a verification service. Check the relevant reference against the named operator and activity. Ask the authority about any discrepancy. A permit search alone cannot confirm that a particular cargo is available.`,
    sources: [
      { title: 'NMDPRA • Licence and permit categories', url: 'https://nmdpra.gov.ng/LPCATEGORIES' },
      { title: 'NMDPRA • Licence and permit verification', url: 'https://nmdpra.gov.ng/LicenseVerification' },
      domestic
    ]
  },
  {
    slug: 'storage-and-throughput',
    title: 'Why tank size tells only half the story',
    category: 'Supply chain',
    date: '2026-12-26',
    image: '/tanks.webp',
    body: `A terminal can receive a shipload in one operation and dispatch that cargo in many smaller road consignments. Storage gives those two schedules room to differ. How much gas passes through the terminal in a month depends on how quickly the stock moves.

## Capacity, stock and throughput

Capacity describes how much a facility can hold under specified conditions. Stock is the quantity there at a particular time. Throughput measures the quantity passing through over a period. Each answers a different question.

Imagine that a terminal dispatches 600 tonnes of LPG in each of four weeks. Its outbound throughput totals 2,400 tonnes over those weeks. That figure tells us very little about how much gas was available on the final Friday. We would also need the opening balance, receipts and any adjustments.

## Read the units on a facility description

Nigeria LNG lists separate storage for liquefied natural gas and for the LPG products propane and butane at its production plant. It describes the tanks in cubic metres, a measure of volume. Buyers usually specify the mass of their orders in metric tonnes.

Turning a volume into a mass requires the density of the particular product at the relevant conditions. Even a precise conversion cannot tell a buyer how much a supplier can release. For that, ask which quantity has been allocated and when it can be collected.`,
    sources: [production, logistics]
  },
  {
    slug: 'panama-canal-and-propane',
    title: 'How a drought in Panama changed the cost of shipping propane',
    category: 'Global trade',
    date: '2026-12-26',
    image: '/trade.webp',
    body: `In 2023, the price of shipping propane from Houston to Chiba in Japan rose by 37% compared with the previous year. Part of the explanation lay in the water level of a lake in Panama.

## A shortcut that depends on rain

Gatún Lake supplies water for the locks of the Panama Canal. When the water level fell in 2023, restrictions cut the number of daily transits from the usual 36 to as few as 24, according to the US Energy Information Administration.

Some ships waited. Others took the longer route around the Cape of Good Hope. On a typical voyage from the US Gulf Coast to East Asia, the detour adds about two weeks to a journey that takes roughly a month through the canal.

As water levels recovered in 2024, freight rates on the Houston–Chiba route fell by 33%. A ship spending extra days on a voyage is unavailable for the next cargo. Restoring a shorter passage puts that carrying capacity back into circulation.

## Reading a freight headline in Nigeria

The figures describe one international propane route. Nigeria’s domestic butane trade includes much shorter coastal journeys. Before using a global headline to explain a local price movement, identify the product, the route and the costs actually borne by the buyer. An overseas freight spike alone tells us little about the cost of a truckload leaving a Nigerian terminal.`,
    sources: [
      { title: 'US Energy Information Administration • Propane exports and Panama Canal freight rates, March 2025', url: 'https://www.eia.gov/Todayinenergy/detail.php?id=64724' },
      domestic
    ]
  }
]
