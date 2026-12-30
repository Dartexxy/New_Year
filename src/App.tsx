import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'
import './midnight/host.css'
import './MemeExhibition.css'
import './MemeResponsive.css'
import AdventuresScreen from './screens/AdventuresScreen'
import AwardsScreen from './screens/AwardsScreen'
import DeparturesScreen from './screens/DeparturesScreen'
import NewYearFinale from './midnight/NewYearFinale'
import { preloadFinale } from './midnight/stage'
import IntroScreen from './screens/IntroScreen'
import MemesScreen from './screens/MemesScreen'
import NumbersScreen from './screens/NumbersScreen'
import OriginScreen from './screens/OriginScreen'
import PersonalScreen from './screens/PersonalScreen'
import ReleaseScreen from './screens/ReleaseScreen'
import WelcomeScreen from './screens/WelcomeScreen'


export default function App(){
 const [phase,setPhase]=useState<'intro'|'active'>('intro')
 const [screen,setScreen]=useState(0)
 const [audioState,setAudioState]=useState<'idle'|'loading'|'playing'|'paused'|'error'>('idle')
 const [audioElement,setAudioElement]=useState<HTMLAudioElement|null>(null)
 const audio=useRef<HTMLAudioElement>(null)
 const audioRef=useCallback((element:HTMLAudioElement|null)=>{audio.current=element;setAudioElement(element)},[])
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{if(audio.current)audio.current.volume=0.8},[])
 useEffect(()=>{if(phase==='active'){window.scrollTo({top:0});if(screen<9)heading.current?.focus({preventScroll:true})}},[screen,phase])
 useEffect(()=>{if(phase!=='active')return;const timer=window.setTimeout(()=>{void preloadFinale().catch(error=>console.warn('Finale background preload failed; assets will retry on entry.',error))},1200);return()=>window.clearTimeout(timer)},[phase])
 async function start(){setPhase('active');setAudioState('loading');try{await audio.current?.play();setAudioState('playing')}catch{setAudioState('error')}}
 async function toggle(){const el=audio.current;if(!el)return;if(!el.paused){el.pause();setAudioState('paused')}else{setAudioState('loading');try{await el.play();setAudioState('playing')}catch{setAudioState('error')}}}
 async function replay(){const el=audio.current;setScreen(0);setPhase('active');if(el){el.currentTime=0;try{await el.play();setAudioState('playing')}catch{setAudioState('error')}}}
 useEffect(()=>{function key(e:KeyboardEvent){if(phase!=='active'||(e.target as HTMLElement)?.closest('button,a,input'))return;if(e.key==='ArrowRight')setScreen(s=>Math.min(s+1,9));if(e.key==='ArrowLeft')setScreen(s=>Math.max(s-1,0))}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[phase])
 const next=()=>setScreen(s=>Math.min(s+1,9));const back=()=>setScreen(s=>Math.max(s-1,0))
 const screenView=()=>{
  const props={headingRef:heading}
  switch(screen){
   case 0:return <WelcomeScreen {...props}/>
   case 1:return <OriginScreen {...props}/>
   case 2:return <NumbersScreen {...props}/>
   case 3:return <AdventuresScreen {...props}/>
   case 4:return <MemesScreen {...props}/>
   case 5:return <AwardsScreen {...props}/>
   case 6:return <ReleaseScreen {...props}/>
   case 7:return <DeparturesScreen {...props}/>
   case 8:return <PersonalScreen {...props}/>
   default:return <NewYearFinale soundtrack={audioElement} onReplay={replay}/>
  }
 }
 return <>
  <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/soundtrack.mp3`} preload='metadata' loop onPlaying={()=>setAudioState('playing')} onPause={()=>setAudioState(s=>s==='loading'?s:'paused')} onError={()=>setAudioState('error')} onWaiting={()=>setAudioState('loading')} onCanPlay={()=>setAudioState(s=>s==='playing'?s:'paused')}/>
  {phase==='intro'?<IntroScreen onStart={start}/>:<main className={'experience screen-'+screen}><div className='topbar'>{screen===9&&<button className='finale-back' type='button' onClick={back} aria-label='Späť na predchádzajúcu kapitolu'>← Späť</button>}<div className='progress-label' aria-label={'Kapitola '+(screen+1)+' z 10'}>{screen+1} / 10</div><div className='progress-track'><span style={{width:`${((screen+1)/10)*100}%`}}/></div>
  <button className='sound-button' type='button' onClick={toggle} aria-label={audioState==='playing'?'Pozastaviť hudbu':'Prehrať hudbu'}>{audioState==='playing'?'Ⅱ':'▶'}</button></div>{audioState==='error'&&<button className='audio-error' type='button' onClick={toggle}>Hudbu sa nepodarilo prehrať. Skúsiť znova?</button>}<div className={`screen-frame${screen === 4 ? ' meme-screen-frame' : ''}`} key={screen}>{screenView()}</div>{screen<9&&<nav className='navigation' aria-label='Navigácia kapitoly'><button type='button' onClick={back} disabled={screen===0}>← Späť</button><button className='primary-button' type='button' onClick={next}>Ďalej →</button></nav>}</main>}
 </>
}
