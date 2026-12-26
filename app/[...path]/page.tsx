import Site from '../Site'
import Future from '../Future'
import PillarPage from '../PillarPage'
import {findPillar} from '../pillars'
import {meta,pages} from '../pages'
import {env} from 'cloudflare:workers'
import {notFound} from 'next/navigation'
type Args={params:Promise<{path:string[]}>}
export const dynamic='force-dynamic'
export async function generateMetadata({params}:Args){
 const path=(await params).path.join('/')
 if(env.DB&&path.startsWith('insights/')){
  try {
   const row=await env.DB.prepare("SELECT title,body,media FROM content WHERE kind='posts' AND id=? AND live=1").bind(path.slice(9)).first<{title:string,body:string,media:string}>()
   if(row){
    const pic=JSON.parse(row.media)?.image?.slice(1,-5)||pages[path]?.[2]||'trade'
    return meta(path,[row.title,row.body.split('\n')[0].slice(0,180),pic])
   }
  }catch{/* Use bundled metadata when the desk is temporarily unavailable. */}
 }
 return meta(path)
}
export default async function Page({params}:Args){
 const path=(await params).path.join('/')
 if(!Object.hasOwn(pages,path)&&!/^insights\/entry-[a-f0-9]{12}$/.test(path))return notFound()
 const pillar=findPillar(path)
 if(pillar)return <Site path={path}><PillarPage id={pillar.id}/></Site>
 if(path==='future')return <Site path={path}><Future/></Site>
 return <Site path={path}/>
}
