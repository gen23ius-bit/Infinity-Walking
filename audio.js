// A slow, pentatonic score and a continuous bed of filtered wind.
export function setupAudio(button) {
 const Context=window.AudioContext || window.webkitAudioContext
 if(!Context){button.hidden=true;return ()=>{}}
 let ctx,master,interval,nextChord,nextBird,bar=0,muted=false
 try{muted=localStorage.getItem('iw.muted')==='yes'}catch{}
 function voice(hz,endHz,time,length,attack,volume){
  const osc=ctx.createOscillator(),amp=ctx.createGain()
  osc.frequency.setValueAtTime(hz,time)
  osc.frequency.exponentialRampToValueAtTime(endHz,time+length)
  amp.gain.setValueAtTime(0,time)
  amp.gain.linearRampToValueAtTime(volume,time+attack)
  amp.gain.exponentialRampToValueAtTime(.00001,time+length)
  osc.connect(amp).connect(master)
  osc.start(time);osc.stop(time+length)
 }
 function schedule(){
  const now=ctx.currentTime
  if(now+.5>=nextChord){
   const time=Math.max(now,nextChord)
   const chord=[[50,57,64,66],[47,54,62,69],[43,50,59,64],[45,52,59,62]][bar++%4]
   chord.forEach((note,i)=>{
    const hz=440*2**((note-69)/12)
    voice(hz,hz,time+i*.22,12,2,.055)
    if(i>0)voice(hz*2,hz*2,time+i*1.4,4,.06,.021)
   })
   nextChord=time+7
  }
  if(now+.5>=nextBird){
   const time=Math.max(now,nextBird),f=1400+Math.random()*900
   voice(f,f*1.4,time,.23,.08,.012)
   voice(f*1.3,f*.86,time+.28,.32,.06,.009)
   nextBird=time+5+Math.random()*9
  }
 }
 function init(){
  ctx=new Context()
  master=ctx.createGain()
  master.gain.value=.65
  master.connect(ctx.destination)
  const noise=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain()
  wind.buffer=noise;wind.loop=true
  filter.type='bandpass';filter.frequency.value=640;filter.Q.value=.6
  level.gain.value=.09
  const breeze=ctx.createOscillator(),depth=ctx.createGain()
  breeze.frequency.value=.083;depth.gain.value=310
  breeze.connect(depth).connect(filter.frequency)
  breeze.start()
  wind.connect(filter).connect(level).connect(master)
  wind.start()
  nextChord=ctx.currentTime;nextBird=nextChord+1.5
 }
 function update(){
  button.classList.toggle('off',muted)
  button.setAttribute('aria-label',muted?'Включить звук':'Выключить звук')
  if(!ctx)return
  if(muted||document.hidden){
   clearInterval(interval);interval=null
   ctx.suspend()
  }else{
   ctx.resume().catch(()=>{})
   if(!interval){schedule();interval=setInterval(schedule,300)}
  }
 }
 function unlock(e){
  if(muted||button.contains(e.target)||ctx?.state==='running')return
  if(!ctx)init()
  update()
 }
 for(const name of ['pointerdown','touchend','keydown','click'])document.addEventListener(name,unlock,true)
 button.onclick=()=>{
  muted=!muted
  try{localStorage.setItem('iw.muted',muted?'yes':'no')}catch{}
  if(!muted&&!ctx)init()
  update()
 }
 document.addEventListener('visibilitychange',update)
 update()
 return function chime(type){
  if(!ctx||muted)return
  const t=ctx.currentTime
  if(type==='horn'){
   for(const f of [335,425])for(const delay of [0,.32])voice(f,f*.985,t+delay,.32,.04,.16)
   return
  }
  voice(880,880,t,.43,.009,.105)
  voice(1318.51,1318.51,t+.075,.62,.012,.075)
 }
}
