import { useEffect, useRef, useState } from 'react'
import './App.css'
import './MemeExhibition.css'
import './MemeResponsive.css'
import AdventuresScreen from './screens/AdventuresScreen'
import AwardsScreen from './screens/AwardsScreen'
import DeparturesScreen from './screens/DeparturesScreen'
import FinaleScreen from './screens/FinaleScreen'
import IntroScreen from './screens/IntroScreen'
import MemesScreen from './screens/MemesScreen'
import NumbersScreen from './screens/NumbersScreen'
import OriginScreen from './screens/OriginScreen'
import PersonalScreen from './screens/PersonalScreen'
import ReleaseScreen from './screens/ReleaseScreen'
import WelcomeScreen from './screens/WelcomeScreen'

const FINALE_MUSIC_START_SECONDS = 745

export default function App(){
 const [phase,setPhase]=useState<'intro'|'active'>('intro')
 const [screen,setScreen]=useState(0)
 const [audioState,setAudioState]=useState<'idle'|'loading'|'playing'|'paused'|'error'>('idle')
 const audio=useRef<HTMLAudioElement>(null)
 const activeAudio=useRef<HTMLAudioElement|null>(null)
 const finaleOutgoing=useRef<HTMLAudioElement|null>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{if(audio.current){audio.current.volume=0.8;activeAudio.current=audio.current}},[])
 useEffect(()=>{if(phase==='active'){window.scrollTo({top:0});heading.current?.focus({preventScroll:true})}},[screen,phase])
 async function start(){setPhase('active');setAudioState('loading');const el=audio.current;if(el)activeAudio.current=el;try{await el?.play();setAudioState('playing')}catch{setAudioState('error')}}
 async function toggle(){const el=activeAudio.current??audio.current;if(!el)return;const other=finaleOutgoing.current;if(!el.paused){el.pause();other?.pause();setAudioState('paused')}else{setAudioState('loading');try{await el.play();if(other)await other.play();setAudioState('playing')}catch{setAudioState('error')}}}
 async function replay(){const el=activeAudio.current??audio.current;setScreen(0);setPhase('active');if(el){el.currentTime=0;try{await el.play();setAudioState('playing')}catch{setAudioState('error')}}}
 useEffect(()=>{function key(e:KeyboardEvent){if(phase!=='active'||(e.target as HTMLElement)?.closest('button,a,input'))return;if(e.key==='ArrowRight')setScreen(s=>Math.min(s+1,9));if(e.key==='ArrowLeft')setScreen(s=>Math.max(s-1,0))}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[phase])
 useEffect(()=>{
  const source=audio.current
  if(!source)return
  const finaleStart=FINALE_MUSIC_START_SECONDS
  const fadeSeconds=2.75
  let frame=0
  let loopTimer=0
  let disposed=false
  let incoming:HTMLAudioElement|null=null
  let onSourcePlay:(()=>void)|null=null
  let loopIncoming:HTMLAudioElement|null=null
  const loopPlayers:HTMLAudioElement[]=[]
  let loopTransition=false
  let originalVolume=source.volume
  let originalLoop=source.loop

  if(screen===9){
   activeAudio.current=source
   originalVolume=source.volume
   originalLoop=source.loop
   source.loop=false
   if(source.currentTime<FINALE_MUSIC_START_SECONDS){
    let metadataReady=false
    let canPlay=false
    let started=false
    const begin=()=>{
     if(disposed||started||source.paused||!metadataReady||!canPlay||!incoming)return
     if(!Number.isFinite(incoming.duration)||incoming.duration<finaleStart+1)return
     started=true
     incoming.currentTime=finaleStart
     incoming.play().then(()=>{
      if(disposed)return
      activeAudio.current=incoming
      setAudioState('playing')
      const startedAt=performance.now()
      const fade=(now:number)=>{
       if(disposed||!incoming)return
       const progress=Math.min(1,(now-startedAt)/(fadeSeconds*1000))
       source.volume=originalVolume*Math.cos(progress*Math.PI/2)
       incoming.volume=originalVolume*Math.sin(progress*Math.PI/2)
       if(progress<1)frame=requestAnimationFrame(fade)
       else{source.pause();source.volume=originalVolume;incoming.volume=originalVolume;finaleOutgoing.current=null}
      }
      frame=requestAnimationFrame(fade)
     }).catch(()=>{if(!disposed&&incoming){incoming.pause();incoming.volume=originalVolume;source.volume=originalVolume;activeAudio.current=source;finaleOutgoing.current=null}})
    }
    const prepareIncoming=()=>{
     if(incoming||disposed)return
     incoming=new Audio(source.currentSrc||source.src)
     incoming.preload='auto'
     incoming.loop=false
     incoming.volume=0
     incoming.muted=source.muted
     incoming.playbackRate=source.playbackRate
     finaleOutgoing.current=source
     incoming.addEventListener('loadedmetadata',()=>{metadataReady=true;if(incoming)incoming.currentTime=finaleStart;begin()})
     incoming.addEventListener('canplay',()=>{canPlay=true;begin()})
     incoming.load()
    }
    onSourcePlay=()=>{if(incoming)begin();else prepareIncoming()}
    source.addEventListener('play',onSourcePlay)
    if(!source.paused)prepareIncoming()
   }
   const prepareLoop=()=>{
    if(loopIncoming)return
    const player=new Audio(source.currentSrc||source.src)
    loopIncoming=player
    loopPlayers.push(player)
    player.preload='auto'
    player.loop=false
    player.volume=0
    player.muted=source.muted
    let metadataReady=false
    let canPlay=false
    const onReady=()=>{
     if(!metadataReady||!canPlay||disposed)return
     player.currentTime=finaleStart
    }
    player.addEventListener('loadedmetadata',()=>{metadataReady=true;player.currentTime=finaleStart;onReady()})
    player.addEventListener('canplay',()=>{canPlay=true;onReady()})
    player.load()
   }
   loopTimer=window.setInterval(()=>{
    const player=activeAudio.current??source
    if(!Number.isFinite(player.duration)||player.duration<=finaleStart)return
    const remaining=player.duration-player.currentTime
    if(remaining<=fadeSeconds+5)prepareLoop()
    if(!player.paused&&loopIncoming&&remaining<=fadeSeconds&&!loopTransition){
     const nextPlayer=loopIncoming
     loopTransition=true
     finaleOutgoing.current=player
     nextPlayer.play().then(()=>{
      if(disposed)return
      activeAudio.current=nextPlayer
      const transitionStart=performance.now()
      const fadeLoop=(now:number)=>{
       if(disposed)return
       const progress=Math.min(1,(now-transitionStart)/(fadeSeconds*1000))
       player.volume=originalVolume*Math.cos(progress*Math.PI/2)
       nextPlayer.volume=originalVolume*Math.sin(progress*Math.PI/2)
       if(progress<1)frame=requestAnimationFrame(fadeLoop)
       else{
        player.pause()
        player.volume=originalVolume
        nextPlayer.volume=originalVolume
        activeAudio.current=nextPlayer
        loopIncoming=null
        finaleOutgoing.current=null
        loopTransition=false
       }
      }
      frame=requestAnimationFrame(fadeLoop)
     }).catch(()=>{loopTransition=false;finaleOutgoing.current=null})
    }
    if(!player.paused&&remaining<=0.25&&!loopTransition)player.currentTime=finaleStart
   },200)
  }else{
   source.loop=originalLoop
   const finalePlayer=activeAudio.current
   if(finalePlayer&&finalePlayer!==source){
    const wasPlaying=!finalePlayer.paused
    source.currentTime=finalePlayer.currentTime
    source.volume=finalePlayer.volume
    source.muted=finalePlayer.muted
    source.playbackRate=finalePlayer.playbackRate
    activeAudio.current=source
    finalePlayer.pause()
    finalePlayer.removeAttribute('src')
    finalePlayer.load()
    if(wasPlaying)void source.play().catch(()=>setAudioState('error'))
   }
   if(finaleOutgoing.current&&finaleOutgoing.current!==source){finaleOutgoing.current.pause();finaleOutgoing.current.volume=originalVolume;finaleOutgoing.current=null}
  }

  return()=>{
   disposed=true
   cancelAnimationFrame(frame)
   window.clearInterval(loopTimer)
   if(screen===9){
    const finalePlayer=activeAudio.current
    if(finalePlayer&&finalePlayer!==source){
     const wasPlaying=!finalePlayer.paused
     source.currentTime=finalePlayer.currentTime
     source.muted=finalePlayer.muted
     source.playbackRate=finalePlayer.playbackRate
     if(wasPlaying)void source.play().catch(()=>setAudioState('error'))
     else source.pause()
    }
     if(onSourcePlay)source.removeEventListener('play',onSourcePlay)
     if(incoming){incoming.pause();incoming.removeAttribute('src');incoming.load()}
     for(const player of loopPlayers){player.pause();player.removeAttribute('src');player.load()}
    source.loop=originalLoop
    source.volume=originalVolume
    finaleOutgoing.current=null
    if(activeAudio.current!==source)activeAudio.current=source
   }
  }
 },[screen])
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
   default:return <FinaleScreen {...props} onReplay={replay}/>
  }
 }
 return <>
  <audio ref={audio} src={`${import.meta.env.BASE_URL}audio/soundtrack.mp3`} preload='metadata' loop onPlaying={()=>{if(activeAudio.current===audio.current)setAudioState('playing')}} onPause={()=>{if(activeAudio.current===audio.current)setAudioState(s=>s==='loading'?s:'paused')}} onError={()=>setAudioState('error')} onWaiting={()=>setAudioState('loading')} onCanPlay={()=>{if(activeAudio.current===audio.current)setAudioState(s=>s==='playing'?s:'paused')}}/>
  {phase==='intro'?<IntroScreen onStart={start}/>:<main className={'experience screen-'+screen}><div className='topbar'><div className='progress-label' aria-label={'Kapitola '+(screen+1)+' z 10'}>{screen+1} / 10</div><div className='progress-track'><span style={{width:`${((screen+1)/10)*100}%`}}/></div>
  <button className='sound-button' type='button' onClick={toggle} aria-label={audioState==='playing'?'Pozastaviť hudbu':'Prehrať hudbu'}>{audioState==='playing'?'Ⅱ':'▶'}</button></div>{audioState==='error'&&<button className='audio-error' type='button' onClick={toggle}>Hudbu sa nepodarilo prehrať. Skúsiť znova?</button>}<div className={`screen-frame${screen === 4 ? ' meme-screen-frame' : ''}`} key={screen}>{screenView()}</div>{screen<9&&<nav className='navigation' aria-label='Navigácia kapitoly'><button type='button' onClick={back} disabled={screen===0}>← Späť</button><button className='primary-button' type='button' onClick={next}>Ďalej →</button></nav>}</main>}
 </>
}
