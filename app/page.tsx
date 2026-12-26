import Site from './Site'
import {base,meta} from './pages'
export const metadata=meta('')
export default function Home(){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'HYSON',url:base})}}/><Site path=""/></>}
