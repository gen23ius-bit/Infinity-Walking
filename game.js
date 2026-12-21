import {runner,onRoad,gesture} from './runner.js'
import {events,eventSkills} from './events.js'
import {eventView} from './event-view.js'
import {arcade,skills} from './arcade.js'
import {hazards} from './hazards.js'
import {turf,undergrowth} from './undergrowth.js'
import {blocked,layout,walk} from './explore.js'
import {dialogue} from './conversations.js'
import {butterflies,verge} from './verge.js'
import {traffic,vehicle} from './traffic.js'
import {stamina} from './stamina.js'
import {villagers} from './villagers.js'
import {birds,landscape,windMaterial} from './countryside.js'
import {createStall,shopLocation,shopX} from './shop.js'
import {mountain,approach} from './mountain.js'
import {setupCoins} from './coins.js'
import * as T from './vendor/three.module.min.js'
import {setupAudio} from './audio.js'
let dirty=true
const $=id=>document.getElementById(id)
const scene=new T.Scene(), cam=new T.PerspectiveCamera(65,1,.25,550)
const renderer=new T.WebGLRenderer({antialias:false})
document.body.append(renderer.domElement)
function resize(){
 dirty=true
 // Bound GPU fill cost on high-density displays.
 const budget=Math.sqrt(960000/(innerWidth*innerHeight))
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.max(1,budget)))
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight
 cam.updateProjectionMatrix()
}
window.onresize=resize
resize()
// Even at the screen edges, reach opaque mist before the nearest
// recycled section (~135 m) or the ends of the asphalt (~137 m).
// Interpolate the position, then measure distance per pixel. The road
// and ground planes have no vertices near the player.
for(const chunk of ['fog_pars_vertex','fog_pars_fragment']){
 T.ShaderChunk[chunk]=T.ShaderChunk[chunk].replace('float vFogDepth','vec3 vFogPosition')
}
T.ShaderChunk.fog_vertex='#ifdef USE_FOG\n vFogPosition = mvPosition.xyz;\n#endif'
T.ShaderChunk.fog_fragment=T.ShaderChunk.fog_fragment.replaceAll('vFogDepth','length(vFogPosition)')
scene.fog=new T.Fog(0xffdcaf,15,106)
scene.add(new T.HemisphereLight(0xfff4de,0xc4a6ad,1.65))
const sun=new T.DirectionalLight(0xffdfa1,2.05)
sun.position.set(6,5,-3)
scene.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(410,48,24),new T.ShaderMaterial({
 side:T.BackSide,
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v; void main(){
 vec3 d=normalize(v);
 float s=distance(d,normalize(vec3(.35,.215,-1.)));
 vec3 c=mix(vec3(1.,.83,.66),vec3(.28,.66,.82),smoothstep(.01,.62,d.y));
 c+=vec3(.39,.25,.09)*exp(-s*5.);
 gl_FragColor=vec4(mix(vec3(1.,1.,.86),c,smoothstep(.047,.05,s)),1.);
 }`
}))
scene.add(sky)
const summit=mountain()
summit.frustumCulled=false
scene.add(summit)
let seed=777
function rand(){ seed=seed*16807%2147483647;return seed/2147483647 }
const box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),pine=new T.ConeGeometry(1,1,8),disc=new T.CircleGeometry(1,14)
const leaf=new T.IcosahedronGeometry(1),windTime={value:0},foliage=windMaterial(windTime)
const grass=new T.ConeGeometry(1,1,3,1,true),flower=new T.OctahedronGeometry()
const solid=new T.MeshLambertMaterial({flatShading:true})
const fly=birds(scene),flutter=butterflies(scene)
const detail=windMaterial(windTime,true)
function batch(parent,detailSide=0){
 const sets=new Map()
 function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.Object3D()
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  if(!sets.has(g))sets.set(g,[])
  sets.get(g).push([o.matrix,new T.Color(c)])
 }
 function finish(){
  for(const [g,list] of sets){
   const small=g===grass||g===flower
   const mesh=new T.InstancedMesh(g,detailSide?detail:small||g===leaf||g===pine?foliage:solid,list.length)
   if(detailSide)mesh.userData.detailSide=detailSide
   else if(small)mesh.userData.near=true
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   parent.add(mesh)
  }
 }
 return [add,finish]
}
const [put,bake]=batch(scene)
// Cottage and garden
put(box,0xf3bd80,-7,1.65,-7,6,3.3,5)
for(let side of [-1,1]){
 put(box,0x9c4335,-7+side*1.65,4.21,-7,4,.25,6,0,0,-side*.56)
 put(box,0x623932,-7+side*2.86,1.7,-4.42,.23,3.4,.24)
}
for(let i=0;i<19;i++)put(box,0xd78d56,-7,3.32+i*.1,-7,6-i*.31,.108,5)
put(box,0x864e40,-8.7,4.9,-7,.7,2.6,.7)
put(box,0x5b3631,-8.7,6.2,-7,.88,.2,.88)
put(box,0x324849,-6,1.18,-4.44,1.27,2.36,.2)
put(rock,0xffdc77,-5.6,1,-4.3,.08,.08,.08)
for(let x of [-8.85,-8.18])for(let y of [1.35,2.08]){
 put(box,0x613e35,x,y,-4.41,.72,.78,.2)
 put(box,0xffde87,x,y,-4.29,.59,.63,.06)
}
put(box,0x996345,-6,.13,-4,2,.26,1)
put(box,0xd7b588,-4.6,.015,-2.95,3.8,.024,1.6)
for(let i=0;i<14;i++)put(box,0xffdfac,-4,.56,-5-i*1.2,.15,1.12,.16)
for(let y of [.35,.84])put(box,0xefc492,-4,y,-12.8,.12,.12,16)
bake()
const surface=document.createElement('canvas')
surface.width=surface.height=512
const ctx=surface.getContext('2d')
ctx.fillStyle='#585662';ctx.fillRect(0,0,512,512)
for(let i=0;i<65000;i++){
 ctx.fillStyle=rand()<.5?'#11112233':'#ede6d922'
 ctx.fillRect(rand()*512,rand()*512,rand()*2+1,rand()*2+1)
}
ctx.fillStyle='#ffefcebb'
for(let x of [12,495])ctx.fillRect(x,0,5,512)
for(const x of [183,325])ctx.fillRect(x,0,5,206)
const map=new T.CanvasTexture(surface)
map.colorSpace=T.SRGBColorSpace
map.wrapT=T.RepeatWrapping;map.repeat.y=48;map.anisotropy=4
const road=new T.Mesh(new T.PlaneGeometry(6,288),new T.MeshLambertMaterial({map}))
road.rotation.x=-Math.PI/2;scene.add(road)
const ground=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshLambertMaterial({map:turf()}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.025;scene.add(ground)
// Keep the existing forest seed after removing the camera-following hills.
for(let i=0;i<40;i++)rand()
// Recycle 40-metre sections around the camera.
const sections=[]
for(let j=0;j<16;j++){
 const group=new T.Group(),[add,finish]=batch(group)
 group.userData.blocks=[]
 for(let side of [-1,1]){
  add(box,0xc4ab7a,side*3.27,-.02,0,.57,.035,40)
  const {kind,open}=landscape(group,j,side,add,batch,box,rock,leaf,flower)
  for(let i=0;i<32;i++){
   const z=19-(i%8)*5-rand()*2,x=side*((side>0&&i<8?7.5:5)+Math.floor(i/8)*6+rand()*3)
   if(j===0&&side<0&&z>-12&&z<5&&x>-14)continue
   if(open&&(i>=8||Math.abs(z)<14))continue
   group.userData.blocks.push({x,z,w:.51,d:.51})
   let h=4+rand()*6
   add(disc,0x657e46,x-1,-.012,z+.6,2.8,1.6,1,-Math.PI/2)
   add(box,0x694535,x,h*.25,z,.38,h*.5,.39)
   if(rand()<.48){
    for(let k=0;k<3;k++)add(pine,[0x245449,0x397453,0x568b55][k],x,h*(.46+k*.17),z,2.3-k*.47,h*.46,2.3-k*.47)
   }else{
    const c=[0x779e38,0x528837,0xdd9739,0x94ae3c][Math.floor(rand()*4)]
    // Offset lobes on both sides of the trunk, darker underneath.
    for(let k=-1;k<=1;k++){
     add(leaf,k?0x567f35:c,x+k*1.24,h*.78-Math.abs(k),z+rand(),2,2.24,1.94,rand(),rand())
    }
    for(const s of [-1,1]){
     add(leaf,s<0?c:0xa5b64b,x+.48,h*.71,z+s*1.22,1.62,1.65,1.5,.5,h,.24)
    }
   }
  }
  undergrowth(group,j,kind,side,batch,flower)
  verge(add,grass,flower,j,side)
  for(let i=0;i<180;i++){
   const x=side*(3.58+rand()*5),z=rand()*40-20
   if(j===0&&side<0&&z>-10&&z<-2)continue
   const tint=rand()<.5?0x728c35:0xbac64e,height=.21+rand()*.45,lean=rand()-.5
   if(i%3)add(grass,tint,x,.12,z,.13,height,.12,0,0,lean)
   if(i%4===0)add(flower,i%8?0xffbb28:0xfff6cd,x,.34,z,.095,.085,.09)
  }
 }
 finish();scene.add(group);sections.push(group)
}
const work=villagers(scene,sections)
const goal=1e6,key='iw.metres'
// A small scree field and trail marker where the pavement ends.
const foot=new T.Group()
foot.position.z=1-goal
scene.add(foot)
const [stone,finishFoot]=batch(foot)
for(let i=0;i<155;i++){
 const across=i<90
 const x=across?rand()*24-12:(i%2?1:-1)*(3.4+rand()*3)
 const z=across?-4-rand()*6:rand()*15-4
 const size=.12+rand()**3*(across?2.1:1)
 stone(rock,[0x6b6972,0x8d8180,0xb59681,0x596077][i%4],x,0,z,size,size*.85,size,rand(),rand())
}
for(let i=0;i<5;i++){
 const r=.7-i*.11
 stone(rock,0x827770,0,.16+i*.29,-2.6,r,.24,r,0,i)
}
stone(box,0x503837,0,2.25,-2.6,.07,2.4,.07)
stone(box,0xf06b2d,.61,3.07,-2.6,1.2,.73,.05)
stone(box,0xffecae,.56,3.07,-2.55,.31,.31,.06,0,0,Math.PI/4)
for(let i=0;i<55;i++){
 const x=rand()*40-20
 const size=1.2+rand()*3
 stone(rock,[0x767481,0x676779,0x99827b][i%3],x,size*.45,-7-rand()*5,size,size*1.5,size,rand(),rand())
}
finishFoot()
let meters=0
try{meters=Math.min(goal,Math.max(0,Number(localStorage.getItem(key))||0))}catch{}
let intro=meters?6:0,autoRun=false,yaw=0,pitch=0,drag,last=performance.now(),shown=-1
function save(){
 try{
  localStorage.setItem(key,meters)
  localStorage.setItem('iw.side',x)
  festival.save()
 }catch{}
}
function begin(){
 intro=6;$('intro').hidden=true;$('intro').style.display='none';$('hud').hidden=false
 setTimeout(()=>$('tip').style.opacity=0,5200)
}
if(intro)begin()
$('skip').onclick=begin
const sound=setupAudio($('sound'))
const lanes=runner()
const player=arcade(id=>coins.active(id))
const obstacles=hazards(scene,batch,box,goal)
const coins=setupCoins(scene,sections,goal,$('wallet'),sound,player)
const drawEvents=eventView(scene)
function landing(m){
 // Use an existing gate and check the path to the crate on both sides.
 const gate=1+Math.round((m-1)/40)*40
 for(const side of [1,-1]){
  for(let at=gate;at<=gate+1;at+=.5){
   let d=3
   while(d<16&&!blocked(sections,d*side,at))d+=.25
   if(d>=11)return {m:at,x:side*(d-1)}
  }
 }
 return {m:gate,x:-4.2}
}
const festival=events(meters,goal,coins,player,landing)
const cars=traffic(goal,coins,sound,player)
const car=vehicle(batch,box)
scene.add(car)
const monitor=$('monitor')
const chat=$('dialogue'),showTalk=dialogue($,pauseControls)
const keys=new Set()
$('returnRoad').onclick=()=>{
 pauseControls();player.cancel();lanes.reset()
 x=0;yaw=0;pitch=0;save()
}
function pauseControls(){
 pending=''
 keys.clear()
 release();stopRun();drag=null
}
$('takeRide').onclick=()=>{pauseControls();cars.accept()}
$('skipRide').onclick=()=>cars.decline()
const perks={
 shoes:'Кроссовки · +15%',
 level1:'Бег до 18 секунд',
 level2:'Восстановление за 9 с',
 level3:'Полные силы · +10%',
 charm:'Харизма',
 reflex:'Реакция · оглушение 1 с',
 collector:'Сбор монет в попутке',
 quiet:'Без машин'
}
for(const [id,[name]] of Object.entries({...skills,...eventSkills}))perks[id]=name
function refreshGear(){
 for(const [id,name] of Object.entries(perks)){
  const button=$('perk-'+id)
  button.disabled=!coins.owned(id)
  const on=coins.active(id)
  button.setAttribute('aria-pressed',String(on))
  const progress=id==='charm'&&coins.owned(id)?' · до попутки '+(4-cars.passes):''
  const paused=coins.active('quiet')&&['charm','collector','reflex'].includes(id)
  button.textContent=name+(paused&&on?' · пауза':progress)
  const label=document.createElement('b')
  label.textContent=button.disabled?'В лавке':on?'Вкл':'Выкл'
  button.append(label)
 }
}
for(const id of Object.keys(perks)){
 const button=document.createElement('button')
 button.id='perk-'+id
 button.onclick=()=>{coins.toggle(id);refreshGear()}
 $('perks').append(button)
}
$('gear').onclick=()=>{pauseControls();refreshGear();monitor.querySelector('details').open=false;monitor.showModal()}
const stall=createStall(batch,box,rock)
scene.add(stall)
const shop=$('shop'),visit=$('visit'),buy=$('buy')
const boost=15
const staminaState=stamina()
const upgrades=['Бег до 18 секунд вместо 12','Восстановление за 9 секунд вместо 18','При полных силах ходьба быстрее на 10%']
let product='shoes'
const benefits={
 shoes:'Скорость ходьбы и бега +'+boost+'%',
 charm:'Каждая четвёртая машина предложит подвезти на 100 м.',
 reflex:'Оглушение при столкновении длится 1 секунду вместо 3.',
 collector:'Собирает все монеты на обеих полосах за 100 м поездки. Для попуток нужна «Харизма».',
 quiet:'Убирает все машины, включая попутки. Вернуть движение можно в меню улучшений.'
}
for(const [id,[name,,description]] of Object.entries({...skills,...eventSkills})){
 const button=document.createElement('button')
 button.id=id;button.textContent=name
 $('products').append(button)
 benefits[id]=description
}
function showProduct(){
 const train=product==='training'
 const special=Object.hasOwn(skills,product)
 const event=Object.hasOwn(eventSkills,product)
 $('eventTab').setAttribute('aria-pressed',String(event))
 $('basic').setAttribute('aria-pressed',String(!special&&!event))
 $('special').setAttribute('aria-pressed',String(special))
 for(const tab of $('products').children){
  tab.hidden=Object.hasOwn(skills,tab.id)!==special||Object.hasOwn(eventSkills,tab.id)!==event
  tab.setAttribute('aria-pressed',String(tab.id===product))
 }
 shop.querySelector('svg').style.display=product==='shoes'?'':'none'
 $('product').textContent=train?'Выносливость · '+coins.level+'/3':$(product).textContent
 $('funds').textContent='В кошельке — '+coins.balance.toLocaleString('ru-RU')+' мон.'
 $('benefit').textContent=train?upgrades[Math.min(coins.level,2)]:benefits[product]
 const price=coins.cost(product)
 const owned=train?!price:coins.owned(product)
 buy.disabled=owned||coins.balance<price
 buy.textContent=owned?(train?'Максимум ✓':'Куплено ✓'):'Купить за '+price+' мон.'
 $('shortfall').textContent=!owned&&buy.disabled?'Не хватает ещё '+(price-coins.balance)+' мон.':''
}
$('eventTab').onclick=()=>{product='forecast';showProduct()}
$('basic').onclick=()=>{product='shoes';showProduct()}
$('special').onclick=()=>{product='doubleJump';showProduct()}
for(const tab of $('products').children)tab.onclick=()=>{product=tab.id;showProduct()}
visit.onclick=()=>{
 pauseControls()
 if(onRoad(x)){
  // Pull off at the current metre without granting distance or collecting coins.
  player.cancel();lanes.reset()
  x=3.7;yaw=-Math.atan2(shopX-x,shopLocation(meters)-meters);pitch=0
  save()
 }
 showProduct()
 shop.showModal()
}
buy.onclick=()=>{
 coins.buy(product)
 showProduct()
}
const options=$('options'),speed=$('speed')
try{speed.value=localStorage.getItem('iw.sensitivity')||'100'}catch{}
let sensitivity
function adjust(){
 sensitivity=speed.valueAsNumber/100
 $('percent').textContent=speed.value+'%'
 try{localStorage.setItem('iw.sensitivity',speed.value)}catch{}
}
adjust()
speed.oninput=adjust
$('reset').onclick=()=>{speed.value=100;adjust()}
$('settings').onclick=()=>{
 release();stopRun();drag=null
 options.showModal()
}
const screenButton=$('screen')
screenButton.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement
function syncScreen(){
 screenButton.classList.toggle('full',!!fullscreen())
 screenButton.setAttribute('aria-label',fullscreen()?'Выйти из полного экрана':'На весь экран')
 resize()
}
document.addEventListener('fullscreenchange',syncScreen)
document.addEventListener('webkitfullscreenchange',syncScreen)
screenButton.onclick=async()=>{
 const root=document.documentElement
 try{
  if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{
  $('tip').textContent='Браузер заблокировал полный экран'
  $('tip').style.opacity=1
  setTimeout(()=>$('tip').style.opacity=0,3000)
 }
}
const stick=$('stick')
let pointer,forward=0,sideways=0,x=meters?0:-1.48
try{
 const saved=localStorage.getItem('iw.side')
 if(saved!==null&&Math.abs(Number(saved))<=42)x=Number(saved)
}catch{}
function release(){
 pointer=undefined
 forward=sideways=0
 stick.firstElementChild.style.transform=''
}
function steer(e){
 if(pointer!==e.pointerId)return
 const rect=stick.getBoundingClientRect(),r=rect.width/2
 const dx=e.clientX-rect.left-r,dy=e.clientY-rect.top-r
 const distance=Math.hypot(dx,dy),scale=Math.min(1,r*.58/(distance||1))
 stick.firstElementChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
 const speed=T.MathUtils.clamp((distance/r-.12)/.46,0,1)
 forward=-dy*speed/(distance||1)
 sideways=dx*speed/(distance||1)

}
stick.onpointerdown=e=>{
 if(pointer!==undefined)return
 pointer=e.pointerId
 stick.setPointerCapture(pointer)
 steer(e)
}
stick.onpointermove=steer
stick.onpointercancel=stick.onpointerup=stick.onlostpointercapture=e=>{
 if(pointer===e.pointerId)release()
}
function setAutoRun(value){
 autoRun=value
 $('auto').classList.toggle('on',autoRun)
 $('auto').setAttribute('aria-pressed',String(autoRun))
 $('auto').textContent=autoRun?'Авто ✓':'Автобег'
}
try{setAutoRun(localStorage.getItem('iw.autoRun')==='1')}catch{setAutoRun(false)}
$('auto').onclick=()=>{
 setAutoRun(!autoRun)
 try{localStorage.setItem('iw.autoRun',autoRun?'1':'0')}catch{}
}
const run=$('run')
let runTouch,shift=false
function stopRun(){runTouch=undefined;shift=false}
run.onpointerdown=e=>{
 if(runTouch!==undefined)return
 runTouch=e.pointerId
 run.setPointerCapture(runTouch)
}
run.onpointerup=run.onpointercancel=run.onlostpointercapture=e=>{
 if(runTouch===e.pointerId)runTouch=undefined
}
run.oncontextmenu=e=>e.preventDefault()
let previousPace=''
function updateRun(active){
 const percent=Math.round(staminaState.energy*100)
 if($('energy').value!==percent)$('energy').value=percent
 const pace=staminaState.resting?'Отдых':'Бег ×2'
 const mode=pace+active
 if(mode===previousPace)return
 previousPace=mode
 $('pace').textContent=pace
 run.classList.toggle('rest',staminaState.resting)
 run.classList.toggle('active',active&&!staminaState.resting)
}
let pending=''
function trigger(id){
 if(intro>=6&&meters<goal&&!cars.blocked&&!player.blocked&&!festival.carry)pending=id
}
for(const id of ['jump','dash','slide']){
 $(id).onpointerdown=e=>{e.preventDefault();trigger(id)}
}
onkeydown=e=>{
 if(options.open||shop.open||monitor.open||chat.open)return
 const skill={Space:'jump',KeyE:'dash',KeyC:'slide'}[e.code]
 if(skill){e.preventDefault();if(!e.repeat)trigger(skill);return}
 if(e.code==='KeyR'&&!e.repeat)$('auto').click()
 if(e.key==='Shift')shift=true
 if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
  keys.add(e.code)
 }
 if(e.code==='Escape')begin()
}
onkeyup=e=>{if(e.key==='Shift')shift=false;keys.delete(e.code)}
window.onblur=()=>{pauseControls();save()}
window.onpagehide=save
document.onvisibilitychange=()=>{last=performance.now();pauseControls();save()}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 drag={pointerId:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,
  swipe:e.pointerType==='touch'&&onRoad(x)&&!festival.carry&&intro>=6}
}
function dragView(e,ending=false){
 if(drag?.pointerId!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,ms=e.timeStamp-drag.t
 if(drag.swipe){
  const action=gesture(dx,dy,ms)
  if(action){
   if(action==='left'||action==='right')lanes.swipe(action==='left'?-1:1)
   else trigger(action)
   drag=null
   return
  }
  if(ms<=210&&!ending)return
  drag.swipe=false
 }
 yaw-=dx*3*sensitivity/innerWidth
 pitch=T.MathUtils.clamp(pitch-dy*2*sensitivity/innerHeight,-1.1,1.1)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onpointermove=e=>dragView(e)
canvas.onpointerup=e=>dragView(e,true)
canvas.onlostpointercapture=()=>drag=null
function advance(dt,inRide){
 player.tick(dt,festival.lowGravity)
 const pressed=(a,b)=>Number(keys.has(a)||keys.has(b))
 const f=forward+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
 const s=sideways+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')
 const road=onRoad(x)&&!festival.carry
 const angle=yaw+.39*Math.max(0,1-meters/9)
 const heldRun=runTouch!==undefined&&!f&&!s&&!festival.carry
 const {ahead,across}=lanes.direction(x,heldRun?1:f,s,angle,festival.carry)
 const moving=!!(ahead||across||player.moving)
 if(!cars.blocked&&!player.blocked&&!inRide&&!festival.carry){
  const sprint=moving&&(autoRun||shift||runTouch!==undefined)
  const pace=staminaState.advance(dt,sprint,Number(coins.active('level1')),coins.active('level2'),coins.active('level3'),player.fury>0)/dt
  const speed=pace*1.65*(coins.active('shoes')?1+boost/100:1)*player.speed
  if(pending){
   const stationary=!moving&&pending!=='jump'
   player.action(pending,stationary?-Math.sin(angle):across,stationary?Math.cos(angle):ahead,speed)
   pending=''
  }
  const {dx,dm}=player.move(dt,across,ahead,speed)
  const lateral=road?lanes.steer(x,s,dt,meters<goal-22):dx
  const next=walk(sections,x,meters,lateral,dm,goal,player.height)
  if(!road&&onRoad(next.x)){yaw=0;pitch=0;lanes.reset()}
  meters=next.meters;x=next.x
 }
 const state=festival.update(dt,meters,x,cars.phase==='waiting'&&!inRide&&!player.blocked,across,ahead)
 meters=state.meters;x=state.x
 if(festival.busy)return ''
 const roadState=cars.update(dt,meters,x,moving)
 if(roadState.x!==x)lanes.reset()
 meters=roadState.meters;x=roadState.x
 if(!inRide&&!cars.blocked&&!player.blocked)return obstacles.check(meters,x,player)
 return ''
}
function updateArcade(){
 const combo=$('combo')
 const label=player.fury?'Безумие · '+Math.ceil(player.fury)+' с':'Комбо ×'+player.score
 if(combo.textContent!==label)combo.textContent=label
 if(combo.hidden!==!player.score)combo.hidden=!player.score
 $('hud').classList.toggle('rush',player.rushing)
 const wait=Math.ceil(player.cooldown*10)/10
 const text=wait?wait.toFixed(1):'Рывок'
 if($('dash').textContent!==text)$('dash').textContent=text
 if($('dash').disabled!==!!wait)$('dash').disabled=!!wait
}
let previousView="",lastDraw=0,elapsed=0
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.5,(now-last)/1000);last=now
 if(innerHeight>innerWidth||document.hidden||options.open||shop.open||monitor.open||chat.open)return
 if(intro<6){
  intro+=dt
  $('intro').style.opacity=intro>5?'0':'1'
  if(intro>=6)begin()
 }
 const from=meters,fromX=x,carried=!!festival.carry
 const rideFrom=cars.phase==='riding'?meters:null
 let hint=''
 // Simulate short steps so a dash cannot tunnel through a car or barrier.
 if(intro>=6&&meters<goal){
  const steps=Math.ceil(dt*40)
  for(let i=0;i<steps&&meters<goal;i++)hint=advance(dt/steps,rideFrom!==null)
 }
 const banner=festival.message(meters,x,yaw)
 $('hud').classList.toggle('danger',festival.danger(meters,x))
 if($('eventBanner').textContent!==banner){
  $('eventBanner').textContent=banner
  $('eventBanner').hidden=!banner
 }
 const riding=cars.phase==='riding'
 const offering=cars.phase==='offer'
 car.visible=cars.phase!=='waiting'&&meters<goal
 if(car.visible){
  car.position.set(cars.lane,0,1-cars.car)
  car.rotation.y=cars.phase==='incoming'?0:Math.PI
 }
 updateRun(!!(autoRun&&(onRoad(x)||forward||sideways||keys.size))||shift||runTouch!==undefined)
 updateArcade()
 const message=meters<goal?cars.message||(!banner?player.message||hint:''):''
 if($('notice').textContent!==message){
  $('notice').textContent=message
  $('traffic').hidden=!message
 }
 if($('offer').hidden===offering)$('offer').hidden=!offering
 $('hud').classList.toggle('busy',riding||offering||meters===goal||!!festival.carry)
 $('hud').classList.toggle('pilot',festival.carry?.id==='storm'&&coins.active('pilot'))
 if(shown!==Math.floor(meters)){
  shown=Math.floor(meters);$('dist').textContent=shown.toLocaleString('ru-RU')
  $('bar').value=shown;save()
  if(shown===goal){
   $('tip').textContent='Миллион метров пройден!'
   $('tip').style.setProperty('opacity','1','important')
   run.hidden=$('auto').hidden=$('stick').hidden=true
  }
 }
 const t=1-T.MathUtils.smoothstep(intro,0,6)
 const start=Math.max(0,1-meters/9)
 const blend=cars.cameraBlend
 const eyeHeight=1.64+festival.lift+player.eye+t*5+Math.sin(meters*7)*.034
 cam.position.set(T.MathUtils.lerp(x+4*t,cars.lane,blend),T.MathUtils.lerp(eyeHeight,2.55,blend),1-meters+8*t)
 const arrival=T.MathUtils.smoothstep(meters,goal-28,goal)
 cam.rotation.set(Math.min(1.45,pitch-.065-.29*t+.32*arrival),yaw+.39*start+.27*t,0,'YXZ')
 const offset=approach(meters,goal)
 const uniforms=summit.material.uniforms
 uniforms.depth.value=-offset+8*t
 uniforms.parallax.value=T.MathUtils.smoothstep(offset,45,112)
 uniforms.clarity.value=.96*T.MathUtils.smoothstep(offset,30,162)
 foot.visible=goal-meters<125
 sky.position.copy(cam.position);ground.position.z=-meters
 ground.material.map.offset.y=(meters%40)/40
 road.position.z=Math.max(Math.floor((144-goal)/6)*6,-Math.floor(meters/6)*6)
 for(const section of sections)section.visible=false
 for(let i=0;i<8;i++){
  const n=i+8*Math.round((meters/40-i)/8)
  const section=sections[layout(n)]
  section.position.z=-40*n
  // Leave a clearing around the marker and keep trees out of the cliff.
  const distance=Math.abs(section.position.z-cam.position.z)
  section.visible=section.position.z>-goal&&distance<140
  for(const child of section.children){
   // The outer plants fade out at 30 m. Skip whole sides beyond that radius.
   const side=child.userData.detailSide
   if(side)child.visible=Math.hypot(Math.max(0,8-side*cam.position.x),Math.max(0,distance-20))<30
   else if(child.userData.near)child.visible=distance<62
  }
 }
 const location=shopLocation(meters)
 stall.visible=Math.abs(location-meters)<115
 stall.position.set(shopX,0,1-location)
 const pullOver=onRoad(x)
 visit.hidden=!!festival.carry||riding||offering||Math.abs(location-meters)>10||(!pullOver&&Math.abs(x-shopX)>3)
 if(!visit.hidden){
  const label=(pullOver?'К лавке → ':'Лавка · ')+location.toLocaleString('ru-RU')+' м'
  if(visit.textContent!==label)visit.textContent=label
 }
 const view=[innerWidth,innerHeight,intro,meters,x,pitch,yaw,player.eye].join(",")
 elapsed+=dt
 if(!dirty&&previousView===view&&now-lastDraw<40)return
 lastDraw=now
 dirty=false
 previousView=view
 windTime.value=elapsed
 fly(elapsed,meters)
 flutter(elapsed,meters)
 const nearby=work(elapsed,meters,x)
 showTalk(!festival.carry&&!offering&&!riding&&visit.hidden?nearby:null)
 const hideReturn=!!festival.carry||Math.abs(x)<=3||riding||offering
 if($('returnRoad').hidden!==hideReturn)$('returnRoad').hidden=hideReturn
 for(const group of sections){
  if(!group.visible)continue
  group.userData.grazers?.forEach(graze=>graze(elapsed))
  if(group.userData.wheel)group.userData.wheel.rotation.x=elapsed*.38
 }
 drawEvents(festival,meters,x)
 obstacles.draw(meters,player.clock)
 coins.update(meters,x,elapsed,rideFrom,from,fromX,carried||!!festival.carry)
 renderer.render(scene,cam)
}
requestAnimationFrame(frame)
