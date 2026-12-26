'use client'
import {useEffect,useState,useRef} from 'react'
import {X,Sparkles,Send,RotateCcw,ClipboardCheck} from 'lucide-react'
import type {Reply,Draft} from './knowledge'
import './assistant.css'

type Turn=Reply & {question:string}
type Transfer=(path:string,fields?:Draft)=>string
const starters=[
  'How can I buy bulk LPG?',
  'Compare two LPG quotes',
  'How do I register as a supplier?',
  'I offer haulage or storage',
  'Follow up on my enquiry',
  'What does LPG mean?'
]
function labels(d:Draft){
  return [
    d.city,
    d.state&&d.state!==d.city?d.state:'',
    d.tonnes?d.tonnes+' t':'',
    d.frequency,
    d.arrangement
  ].filter(Boolean).join(' · ')
}
function OpenRoute({turn,transfer}:{turn:Turn,transfer:Transfer}){
  const [expanded,setExpanded]=useState(false)
  const review=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(expanded)review.current?.scrollIntoView({block:'nearest'})
  },[expanded])
  const {link,draft,label}=turn
  if(!link)return null
  if(!draft||!Object.keys(draft).length)return <a className="textlink" href={link}>{label}</a>
  const target=link==='/calculator'?'calculator':'enquiry form'
  return <div className="hy-transfer">
    <button className="hy-review" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
      <ClipboardCheck size={17} aria-hidden/>Review details for the {target}
    </button>
    {expanded&&<div ref={review} className="hy-confirm">
      <strong>{labels(draft)}</strong>
      <p>Continue with these details? Only the values above will appear in the page address. You can edit them before use. Nothing is submitted.</p>
      <button onClick={()=>window.location.assign(transfer(link,draft))}>Use these details</button>
    </div>}
    <a href={link}>Open the {target} without details</a>
  </div>
}
export default function Chat({home,faqs}:{home:boolean,faqs:{title:string,body:string}[]}){
  const [busy,setBusy]=useState(false),[question,set]=useState(''),[list,replace]=useState<Turn[]>([]),[top,atTop]=useState(true)
  const modal=useRef<HTMLDialogElement>(null),box=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null)
  const generation=useRef(0),transfer=useRef<Transfer>(()=>'/contact')
  useEffect(()=>{
    function onScroll(){atTop(window.scrollY<100)}
    onScroll()
    window.addEventListener('scroll',onScroll)
    return()=>window.removeEventListener('scroll',onScroll)
  },[])
  useEffect(()=>{
    const log=box.current
    if(log)log.scrollTop=log.scrollHeight
  },[list])
  function reset(){
    generation.current++
    setBusy(false)
    replace([])
    set('')
    input.current?.focus()
  }
  async function send(q:string){
    q=q.trim()
    if(!q||busy)return
    const session=++generation.current
    setBusy(true)
    try{
      const {answer,confirmedPath}=await import('./knowledge')
      if(session!==generation.current)return
      transfer.current=confirmedPath
      const previous=list.at(-1)
      const v=answer(q,previous?.intent||'',faqs,previous)
      // Do not echo personal details or credentials into the chat history.
      const question=v.intent==='private'?'Private question hidden':q
      replace(old=>[...old,{question,...v}].slice(-20))
      set('')
    }catch{
      if(session===generation.current)replace(old=>[...old,{question:'Question unavailable',intent:'unknown',text:'I could not load the guide. You can send a question to the team.',link:'/contact/general',label:'Contact Hyson'}])
    }finally{
      if(session===generation.current){setBusy(false);input.current?.focus()}
    }
  }
  return <>
    <button className={'ask '+(top&&home?'':'mini')} aria-label="Ask Hyson" aria-haspopup="dialog" onClick={()=>{modal.current?.showModal();input.current?.focus()}}>
      <Sparkles size={19} strokeWidth={1.8} aria-hidden/><span>Ask Hyson</span>
    </button>
    <dialog className="chat hy-chat" ref={modal} aria-label="Ask Hyson" onClick={e=>{if(e.target===e.currentTarget||(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.target instanceof Element&&e.target.closest('a[href]')))e.currentTarget.close()}}>
      <div className="chatbox">
        <div className="chathead">
          <Sparkles aria-hidden/>Ask Hyson
          <button className="iconbtn" aria-label="Reset conversation" onClick={reset}><RotateCcw size={18}/></button>
          <button className="iconbtn" aria-label="Close assistant" onClick={()=>modal.current?.close()}><X/></button>
        </div>
        <div className="chatlog" ref={box}>
          <p>I’m Hyson’s automated guide. Ask about bulk LPG, comparing quotes or Hyson’s plans for the future.</p>
          <small>This chat stays in your browser. Leave out personal details, receipt codes and confidential information.</small>
          {!list.length&&<div className="starters">{starters.map(q=><button key={q} type="button" onClick={()=>send(q)}>{q}</button>)}</div>}
          <div role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" aria-busy={busy}>
            {list.map((v,i)=><div key={generation.current-list.length+i} className="hy-turn">
              <div className="usertext">{v.question}</div>
              {v.source==='faq'&&<small className="hy-origin">Approved answer</small>}
              <p>{v.text}</p>
              <OpenRoute turn={v} transfer={transfer.current}/>
            </div>)}
          </div>
        </div>
        <form onSubmit={e=>{e.preventDefault();send(question)}}>
          <input maxLength={450} autoComplete="off" ref={input} aria-label="Ask a question" placeholder="Ask a question…" value={question} onChange={e=>set(e.target.value)}/>
          <button className="iconbtn" aria-label="Send question" disabled={busy||!question.trim()}><Send size={20}/></button>
        </form>
      </div>
    </dialog>
  </>
}
