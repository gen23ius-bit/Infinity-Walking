import * as T from './vendor/three.module.min.js'

// Fixed pools shared by both events. Coordinates stay local to the player.
export function eventView(scene){
 const root=new T.Group(),pose=new T.Object3D(),color=new T.Color()
 const solid=new T.MeshLambertMaterial({flatShading:true})
 const glow=new T.MeshBasicMaterial()
 const mist=new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
 scene.add(root)
 function pool(shape,mat=solid){
  const mesh=new T.InstancedMesh(shape,mat,128)
  mesh.frustumCulled=false;root.add(mesh)
  mesh.count=0
  return (c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz)
   pose.updateMatrix()
   mesh.setMatrixAt(mesh.count,pose.matrix)
   mesh.setColorAt(mesh.count++,color.set(c))
  }
 }
 const cube=pool(new T.BoxGeometry()),ball=pool(new T.IcosahedronGeometry(1))
 const drum=new T.CylinderGeometry(1,1,1,16)
 const disc=pool(drum),light=pool(drum,glow)
 const beam=pool(new T.CylinderGeometry(.35,1,1,18,1,true),mist)
 const ring=pool(new T.TorusGeometry(1,.055,5,28),glow)
 const cloud=pool(new T.CylinderGeometry(1,.65,1,14,1,true),mist)
 function cow(x,z,t){
  const cream=0xffeed3,brown=0x6f3827
  ball(cream,x,.96,z,.68,.62,1.12)
  ball(brown,x+.26,1.1,z-.23,.5,.52,.59)
  cube(brown,x,1.29,z+.84,.87,.74,.6)
  cube(0xffb092,x,1.1,z+1.16,.78,.39,.28)
  for(const s of [-1,1]){
   cube(cream,x+s*.42,1.72,z+.8,.16,.36,.17,0,0,-s*.5)
   cube(0x21191b,x+s*.23,1.44,z+1.15,.12,.14,.06)
   cube(0x653328,x+s*.19,1.13,z+1.31,.09,.1,.03)
   for(const a of [-1,1])cube(brown,x+s*.36,.46,z+a*.49,.2,.86,.22,.6*s*a*Math.sin(t*14))
  }
 }
 return (events,m,x)=>{
  root.visible=!!events.active.length
  if(!root.visible)return
  root.position.z=1-m
  for(const mesh of root.children)mesh.count=0
  for(const e of events.active){
   const {t,objects,id}=e
   if(id==='storm'){
    const z=events.carry?5+t*4:-12+4*t
    for(let i=0;i<12;i++){
     const r=1+i*.6,a=4*t+i
     cloud(0x626781,.6*Math.cos(a),i*1.6+1,z+.5*Math.sin(a),r,2,r,0,a)
     for(let j=0;j<4;j++){
      const b=a+j*1.57
      cube(j%2?0x68833a:0x98643c,r*Math.cos(b),i*1.6+.5+j*.3,z+r*Math.sin(b),.65,.18,.3,a,b)
     }
    }
   }else if(id==='herd'){
    if(events.carry){
     for(const s of [-1,1])cube(0xffedcc,x+s*.39,1.88,-1.35,.16,.53,.18,0,0,-s*.6)
     ball(0x703720,x,1.48,-1.28,.62,.53,.54)
    }
    for(const c of objects)cow(c.x,m-c.m,t+c.m*.1)
   }else if(id==='ufo'){
    const z=m-e.m,y=5.2+.28*Math.sin(t*3)
    disc(0x43516d,e.x,y,z,2.35,.4,2.35)
    ball(0x75e8ec,e.x,y+.35,z,1.34,1,1.34)
    beam(0x4dffe6,e.x,y/2,z,1.25,y,1.25)
    ring(0x15ffe8,e.x,.05,z,1.25,1.25,1.25,Math.PI/2)
    for(let j=0;j<10;j++)light(j%2?0xffff8f:0x64faff,e.x+2*Math.cos(j*.628+t),y-.22,z+2*Math.sin(j*.628+t),.19,.15,.19)
   }else if(id==='rain'){
    for(const c of objects){
     disc(0xffb312,c.x,c.y,m-c.m,.32,.1,.32,Math.PI/2,0,t*2+c.m)
     light(0xffeb74,c.x,c.y,m-c.m,.21,.112,.21,Math.PI/2,0,t*2+c.m)
    }
   }else if(id==='fire'){
    for(const r of objects){
     const left=r.impact-t,y=Math.max(.1,12*left),z=m-r.m
     ring(0xff2821,r.x,.12,z,2,2,2,Math.PI/2)
     ring(0xff8521,r.x,.13,z,Math.max(.05,left),Math.max(.05,left),1,Math.PI/2)
     ball(0x652a23,r.x,y,z,.86,.86,.86,t,t)
     light(0xff6b0e,r.x,y+.65,z,.57,1.2,.57)
     if(r.hit)for(let i=0;i<9;i++)ball(0xff882a,r.x-left*5*Math.cos(i*7),.2-left*2,z-left*5*Math.sin(i*7),.23,.28,.21)
    }
   }else if(id==='drop'){
    const {x,m:at}=e.target,z=m-at,y=Math.max(.8,12-t*2.8)
    cube(0xc33724,x,y,z,1.65,1.55,1.65)
    for(const s of [-1,1]){
     cube(0xffb435,x+s*.49,y,z,.18,1.61,1.69)
     cube(0xffb435,x,y,z+s*.49,1.7,1.62,.18)
     if(t<4)cube(0xfaf0cd,x+s*1.14,y+2,z,.05,3.9,.05,0,0,-s*.36)
    }
    if(t<4)ball(0xff562d,x,y+4,z,2.95,1.2,2.95)
    light(0xffda56,x,y+6,z,.16,11,.16)
    for(let i=0;i<3;i++)ring(0xffde65,x,y+2+i+.3*Math.sin(5*t),z,.8,.8,.8,Math.PI/2)
    ring(0xffdf66,x,.12,z,1.7,1.7,1.7,Math.PI/2)
   }
  }
  for(const mesh of root.children){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
 }
}
