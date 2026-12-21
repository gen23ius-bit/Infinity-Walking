import * as T from './vendor/three.module.min.js'

// Articulate each activity locally, then draw nearby villagers in two batches.
export function villagers(scene,sections){
 const material=new T.MeshLambertMaterial({flatShading:true})
 const cubes=new T.InstancedMesh(new T.BoxGeometry(),material,512)
 const rounds=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,10),material,96)
 const faces=new T.InstancedMesh(new T.IcosahedronGeometry(1),material,64)
 const batches=[cubes,rounds,faces]
 for(const mesh of batches){
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
 }
 const actors=[]
 let actor
 function joint(parent,x,y,z){
  const node=new T.Object3D()
  node.position.set(x,y,z)
  parent.add(node)
  return node
 }
 function part(parent,color,x,y,z,w,h,d,mesh=cubes){
  const node=joint(parent,x,y,z)
  node.scale.set(w,h,d)
  actor.parts.push({node,mesh,color:new T.Color(color)})
  return node
 }
 const wood=0x825237,skin=0xe4a371,hat=0xf5c55d,navy=0x283852,white=0xfff6d8
 function person(parent,shirt,cap,seated=false){
  const body=joint(parent,0,seated?0:.85,0)
  for(const side of [-1,1]){
   part(body,navy,side*.125,seated?0:-.36,seated ? .23 : 0,.2,seated ? .2 : .74,seated ? .63 : .22)
   if(!seated)part(body,wood,side*.125,-.69,.045,.21,.16,.32)
  }
  const torso=joint(body,0,0,0)
  part(torso,shirt,0,.32,0,.28,.65,.21,rounds)
  part(torso,skin,0,.83,0,.223,.245,.221,faces)
  part(torso,wood,0,.08,0,.29,.09,.225,rounds)
  part(torso,shirt===white?navy:0xbb3926,0,.62,0,.229,.085,.21,rounds)
  for(const sign of [-1,1]){
   part(torso,navy,sign*.077,.85,.191,.04,.044,.034)
   part(torso,skin,sign*.197,.82,0,.04,.056,.04,faces)
   part(torso,navy,sign*.129,.35,.173,.047,.5,.04)
  }
  part(torso,wood,0,.88,-.1,.218,.21,.158,faces)
  part(torso,cap,0,1.04,.04,.36,.06,.36,rounds)
  part(torso,cap,0,1.14,0,.23,.17,.23,rounds)
  const arms=joint(torso,0,.53,0)
  for(const side of [-1,1]){
   part(arms,shirt,side*.29,-.23,0,.15,.55,.2)
   part(arms,skin,side*.29,-.56,0,.15,.17,.17)
  }
  return {torso,arms}
 }
 function tractor(root){
  const red=0xd43e24
  part(root,red,0,1.06,.29,1.47,.64,2.86)
  part(root,red,0,1.57,.95,1.32,.61,1.62)
  part(root,navy,0,1.46,1.78,1.14,.72,.08)
  part(root,navy,.43,2.34,.9,.11,1.26,.11)
  part(root,red,0,2.98,-.67,1.9,.15,1.84)
  const wheels=[]
  for(const side of [-1,1]){
   part(root,white,side*.47,1.73,1.85,.21,.21,.12)
   part(root,navy,side*.68,2.13,-1.15,.08,1.7,.08)
   for(const front of [true,false]){
    const r=front ? .53 : .84
    const wheel=joint(root,side*.92,r+.08,front?1.15:-.9)
    part(wheel,0x272635,0,0,0,r,.49,r,rounds).rotation.z=Math.PI/2
    part(wheel,hat,side*.25,0,0,r*.56,.07,r*.56,rounds).rotation.z=Math.PI/2
    part(wheel,wood,side*.30,0,0,.04,r*.9,.09)
    wheels.push({wheel,r})
   }
  }
  const seat=joint(root,0,1.45,-.64)
  person(seat,0x256679,hat,true).arms.rotation.x=-1.23
  return t=>{
   const a=t*.19
   root.position.set(16+5*Math.sin(a),0,12*Math.cos(a))
   root.rotation.y=Math.atan2(5*Math.cos(a),-12*Math.sin(a))
   for(const {wheel,r} of wheels)wheel.rotation.x=t*1.7/r
  }
 }
 function hay(root){
  const {torso,arms}=person(root,0x27908c,hat)
  part(arms,wood,0,-.58,0,.69,.07,.07)
  part(arms,wood,0,-.98,0,.075,1.02,.075)
  part(arms,navy,0,-1.47,0,.44,.06,.06)
  for(let i=-1;i<=1;i++)part(arms,navy,i*.19,-1.63,0,.045,.35,.045)
  for(let i=0;i<5;i++)part(root,0xd59535,0,.21,1.6,1.15-i*.14,.18+i*.14,1.15-i*.14,rounds)
  return t=>{
   const lift=(1+Math.sin(t*1.7))*.5
   torso.rotation.x=.68-.55*lift
   arms.rotation.x=-1.68-.23*lift
   arms.rotation.z=.12-.24*lift
  }
 }
 function beekeeper(root){
  const {torso,arms}=person(root,white,white)
  part(torso,0x524c3f,0,.83,.18,.39,.34,.05)
  for(const x of [-1.5,0,1.5]){
   for(let i=0;i<3;i++)part(root,i%2?white:0xf5b034,x,.29+i*.28,1,.95,.26,.85)
   part(root,0x337478,x,1.06,1,1.06,.12,.96)
   part(root,wood,x,.35,.55,.53,.07,.04)
  }
  part(arms,wood,0,-.64,0,.73,.09,.1)
  part(arms,hat,0,-.65,.18,.57,.07,.34)
  return t=>{
   torso.rotation.x=.33+.2*Math.sin(t)
   arms.rotation.x=-1.4+.28*Math.sin(t)
  }
 }
 function chopping(root){
  const {torso,arms}=person(root,0xb9482f,0x324d48)
  part(root,wood,0,.38,1.13,.44,.62,.44,rounds)
  part(root,0xb57740,0,.86,1.13,.16,.35,.16,rounds)
  part(arms,wood,0,-.63,0,.69,.09,.09)
  part(arms,wood,0,-.88,0,.08,.7,.08)
  part(arms,0x485562,0,-1.17,.06,.19,.24,.31)
  for(let i=0;i<6;i++)part(root,wood,-1.6+i%3*.38,.23+Math.floor(i/3)*.37,1,.19,1.3,.19,rounds).rotation.x=1.57
  return t=>{
   const swing=Math.pow(.5+.5*Math.cos(t*2.2),3)
   torso.rotation.x=swing*.4
   arms.rotation.x=-2.82+1.17*swing
  }
 }
 function shepherd(root){
  const {torso}=person(root,0x476438,hat)
  part(root,wood,-.35,1,.1,.06,2,.06)
  const dog=joint(root,0,.45,1)
  part(dog,navy,0,0,0,.36,.43,.88)
  part(dog,white,0,.27,.41,.37,.39,.4)
  part(dog,navy,0,.25,.65,.23,.13,.12)
  const legs=[]
  for(const s of [-1,1]){
   part(dog,navy,s*.16,.46,.39,.1,.19,.12)
   for(const end of [-1,1]){
    const leg=joint(dog,s*.12,-.1,end*.29)
    part(leg,wood,0,-.16,0,.09,.36,.1)
    legs.push(leg)
   }
  }
  return t=>{
   torso.rotation.y=.48*Math.sin(t*.66)
   dog.position.set(3*Math.sin(t*.66),.48+.04*Math.sin(t*12),1.6+Math.cos(t*.66))
   dog.rotation.y=Math.atan2(3*Math.cos(t*.66),-Math.sin(t*.66))
   legs.forEach((leg,i)=>leg.rotation.x=(i===0||i===3?1:-1)*.52*Math.sin(t*6))
  }
 }
 function camper(root){
  const {arms,torso}=person(root,0xb65132,navy)
  part(arms,white,.29,-.62,.07,.12,.19,.12,rounds)
  return t=>{
   arms.rotation.x=-1.15-.18*Math.sin(t)
   torso.rotation.y=.2*Math.cos(t*.75)
  }
 }
 for(const [index,x,z,angle,work] of [
  [1,0,0,0,tractor],[2,-12,3,-.7,hay],[3,9,-3,1.1,shepherd],
  [4,12,0,.9,chopping],[5,12,5,.6,beekeeper],[6,-10,1,-1,shepherd],[9,14,1,-1.7,camper]
 ]){
  const anchor=new T.Group()
  actor={anchor,section:sections[index],parts:[]}
  const root=joint(anchor,x,0,z)
  actor.root=root
  actor.job=work.name
  root.rotation.y=angle
  actor.animate=work(root)
  actors.push(actor)
 }
 let active=''
 return (time,meters,x)=>{
  let nearby
  for(const mesh of batches){mesh.position.z=-meters;mesh.count=0}
  const key=actors.map(({section})=>section.visible&&Math.abs(section.position.z+meters)<120?'1':'0').join('')
  for(let i=0;i<actors.length;i++){
   if(key[i]==='0')continue
   const {section,anchor,animate,parts}=actors[i]
   anchor.position.z=section.position.z+meters
   animate(time+i*5)
   const {root,job}=actors[i]
   if(Math.hypot(root.position.x-x,anchor.position.z+root.position.z-1)<4)nearby=job
   anchor.updateMatrixWorld()
   for(const {node,mesh,color} of parts){
    mesh.setMatrixAt(mesh.count,node.matrixWorld)
    if(key!==active)mesh.setColorAt(mesh.count,color)
    mesh.count++
   }
  }
  for(const mesh of batches){
   mesh.instanceMatrix.needsUpdate=true
   if(key!==active&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
  active=key
  return nearby
 }
}
