import * as T from './vendor/three.module.min.js'

export function setupCoins(scene,sections,goal,wallet,chime){
 // Four bits per 40 m section, keyed by world position, not the recycled mesh.
 let collected=''
 try{collected=localStorage.getItem('iw.coins')||''}catch{}
 const mask=index=>parseInt(collected[index],16)||0
 let total=0
 for(let i=0;i<collected.length;i++){
  for(let bits=mask(i);bits;bits&=bits-1)total++
 }
 // The purchase receipt records both ownership and the amount spent.
 const price=30
 let paid=0
 try{paid=Number(localStorage.getItem('iw.shoes'))||0}catch{}
 const prices=[20,45,75]
 let training=[]
 try{
  const saved=JSON.parse(localStorage.getItem('iw.training'))
  if(Array.isArray(saved)&&saved.length<=prices.length&&saved.every(Number.isSafeInteger))training=saved
 }catch{}
 const extras={charm:45,reflex:25,collector:40,quiet:90}
 let purchases={},disabled=[]
 try{
  purchases=JSON.parse(localStorage.getItem('iw.extras'))||{}
  disabled=JSON.parse(localStorage.getItem('iw.disabled'))||[]
 }catch{}
 function owned(id){
  if(id==='shoes')return paid>0
  if(id.startsWith('level'))return training.length>=Number(id.slice(5))
  return !!purchases[id]
 }
 function active(id){return owned(id)&&!disabled.includes(id)}
 function toggle(id){
  if(!owned(id))return
  disabled=active(id)?[...disabled,id]:disabled.filter(item=>item!==id)
  try{localStorage.setItem('iw.disabled',JSON.stringify(disabled))}catch{}
 }
 function balance(){
  return total-paid-training.reduce((sum,cost)=>sum+cost,0)-Object.keys(extras).reduce((sum,id)=>sum+(purchases[id]||0),0)
 }
 function refresh(){wallet.textContent=balance().toLocaleString('ru-RU')}
 refresh()
 function cost(id){
  return id==='training'?prices[training.length]:id==='shoes'?price:extras[id]
 }
 function buy(id){
  const amount=cost(id)
  if(!amount||balance()<amount||owned(id))return
  if(id==='training'){
   training.push(amount)
   try{localStorage.setItem('iw.training',JSON.stringify(training))}catch{}
  }else if(id==='shoes'){
   paid=amount
   try{localStorage.setItem('iw.shoes',String(paid))}catch{}
  }else{
   purchases[id]=amount
   try{localStorage.setItem('iw.extras',JSON.stringify(purchases))}catch{}
  }
  refresh()
  chime()
 }
 function collect(section,bit){
  const digit=(mask(section)|bit).toString(16)
  collected=collected.slice(0,section).padEnd(section,'0')+digit+collected.slice(section+1)
  try{localStorage.setItem('iw.coins',collected)}catch{}
  total++
  refresh()
  wallet.animate([{transform:'scale(1.18)',background:'#aa731a'},{}],{duration:350})
  chime()
 }
 const parts=[]
 function part(geometry,color){
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color}),sections.length*4)
  mesh.frustumCulled=false
  parts.push(mesh)
  scene.add(mesh)
 }
 part(new T.CylinderGeometry(.32,.32,.09,24).rotateX(Math.PI/2),0xffe370)
 part(new T.CylinderGeometry(.265,.265,.1,24).rotateX(Math.PI/2),0xf79d14)
 part(new T.BoxGeometry(.19,.19,.11).rotateZ(Math.PI/4),0xfff7be)
 const pose=new T.Object3D()
 function update(meters,x,time,rideFrom=null){
  let count=0
  for(const group of sections){
   if(!group.visible)continue
   const section=-group.position.z/40
   if(section<0)continue
   for(let i=0;i<4;i++){
    const bit=1<<i
    const distance=section*40-14+10*i
    if(distance<=0||distance>=goal||mask(section)&bit||Math.abs(distance-meters)>108)continue
    const lane=distance===6?-1.48:1.65*Math.round(Math.sin(section*4.17+i*1.81))
    // Sweep every metre crossed, including the frame when the driver leaves.
    const pickup=rideFrom===null?Math.hypot(distance-meters,lane-x)<1.15
     :active('collector')&&distance>rideFrom&&distance<=meters
    if(pickup){
     collect(section,bit)
     continue
    }
    pose.position.set(lane,1.06+.075*Math.sin(2*time+distance),1+(meters-distance))
    pose.rotation.y=1.5*time+distance*.17
    pose.updateMatrix()
    for(const mesh of parts)mesh.setMatrixAt(count,pose.matrix)
    count++
   }
  }
  for(const mesh of parts){
   // Keep instance transforms small enough to preserve the raised detail near 1,000 km.
   mesh.position.z=-meters
   mesh.count=count
   mesh.instanceMatrix.needsUpdate=true
  }
 }
 return {update,buy,cost,owned,active,toggle,get balance(){return balance()},get level(){return training.length}}
}
