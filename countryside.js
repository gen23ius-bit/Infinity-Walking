import {hillStart,treeLimit} from './undergrowth.js'
import {landmark} from './explore.js'
import * as T from './vendor/three.module.min.js'

// Bend the canopy more than the lower branches. All plants share the same gusts.
export function windMaterial(clock,detail=false){
 const material=new T.MeshLambertMaterial({flatShading:true})
 if(detail)material.defines={UNDERGROWTH:1}
 material.onBeforeCompile=shader=>{
  shader.uniforms.windTime=clock
  shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec3 p=(instanceMatrix*vec4(transformed,1.)).xyz;
   #ifdef UNDERGROWTH
    vec3 center=instanceMatrix[3].xyz;
    float range=length((modelViewMatrix*vec4(center,1.)).xyz);
    p=mix(p,center,smoothstep(20.,30.,range));
   #endif
   float phase=p.x*.33+p.z*.15708-windTime*1.45;
   float gust=sin(phase)+.35*sin(phase*2.3+windTime);
   float sway=p.y*(.027+.15*(1.-smoothstep(.4,1.8,p.y)));
   vec3 displacement=vec3(gust,0.,.38*cos(phase))*sway;
   vec4 mvPosition=modelViewMatrix*vec4(p+displacement,1.);
   gl_Position=projectionMatrix*mvPosition;
  `)
 }
 return material
}

// A single mipmapped surface keeps the furrows smooth at grazing angles.
const fieldPlane=new T.PlaneGeometry(31,40)
let wheat
function wheatField(){
 if(!wheat){
  const strip=document.createElement('canvas')
  strip.width=1;strip.height=512
  const ctx=strip.getContext('2d')
  for(let y=0;y<512;y++){
   const wave=Math.cos(y*Math.PI/16)
   const v=8*wave+3*Math.cos(y*Math.PI/8)
   ctx.fillStyle='rgb('+(233+v)+','+(181+v)+','+(74+v)+')'
   ctx.fillRect(0,y,1,1)
  }
  const map=new T.CanvasTexture(strip)
  map.colorSpace=T.SRGBColorSpace
  map.minFilter=T.LinearMipmapLinearFilter
  wheat=new T.MeshLambertMaterial({map})
 }
 const field=new T.Mesh(fieldPlane,wheat)
 field.rotation.x=-Math.PI/2
 return field
}

const shadow=new T.CircleGeometry(1,12)
const slope=new T.SphereGeometry(1,12,6)
const bale=new T.CylinderGeometry(1,1,1,12)
const tower=new T.CylinderGeometry(1.28,2,6,10)
const roof=new T.ConeGeometry(2,2.4,10)
const cream=0xffe2aa,wood=0x77432c,clay=0xb44d35
export function landscape(group,j,side,add,batch,box,rock,leaf,flower){
 const kind=j>=8?(side>0?j:8+(j-5)%8):side<0?[3,6,5,1,7,4,0,2][j]:j
 const village=kind===1||kind===4
 const meadow=kind===0||kind===3||kind===6
 const mill=kind===3
 const open=kind!==2&&kind!==7
 let seed=(kind+7)*317+j*63
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const place=(shape,c,x,y,z,...args)=>add(shape,c,side*x,y,z,...args)
 const block=(...args)=>place(box,...args)
 const stop=(x,z,w,d,fence=false)=>group.userData.blocks.push({x:x*side,z,w:w+.23,d:d+.23,fence})
 for(let i=0;i<3;i++){
  place(slope,[0x628367,0x85994c,0x557e69][i],hillStart+18+rand()*10,-3,i*17-17,18,10+rand()*13,32)
 }
 if(!open){
  for(let i=0;i<24;i++){
   const x=27+rand()*(treeLimit-27),z=rand()*38-19,h=4+rand()*5
   stop(x,z,.28,.28)
   block(wood,x,h*.3,z,.43,h*.6,.43)
   place(leaf,i%3?0x466f32:0x89a135,x,h*.79,z,2.3,h*.46,2.1)
   place(leaf,0x395f36,x+.84,h*.58,z+.6,1.9,1.5,1.8)
  }
  return {kind,open}
 }
 const start=j===0&&side<0?15:8
 if(kind>=8){
  landmark(kind,side,add,block,stop,box,leaf,rock,flower,rand)
 }else if(!meadow){
  const field=wheatField()
  field.position.set(23.5*side,.08,0)
  group.add(field)
  for(let i=0;i<6;i++){
   const x=24+rand()*6,z=i*5.7-14+rand()*2
   stop(x,z,.84,1)
   place(bale,0xd89133,x,.98,z,1,1.65,1,0,0,Math.PI/2)
   place(bale,0xffce62,x-.84,.98,z,.81,.05,.81,0,0,Math.PI/2)
  }
 }else{
  // Grazing flock, with a few lambs.
  const heads=new T.InstancedMesh(rock,new T.MeshLambertMaterial({color:0x493d37,flatShading:true}),9)
  const flock=[]
  group.add(heads)
  const pose=new T.Object3D()
  const grazers=group.userData.grazers ??= []
  grazers.push(time=>{
   flock.forEach(({x,z,s,dir},i)=>{
    const lift=T.MathUtils.smoothstep(Math.sin(time*.85+i*2.4),.18,.85)
    pose.position.set(side*(x-.14),s*(.48+.87*lift),z+dir*s*1.13)
    pose.rotation.x=dir*(lift-.8)
    pose.scale.set(s*.45,s*.55,s*.46)
    pose.updateMatrix()
    heads.setMatrixAt(i,pose.matrix)
   })
   heads.instanceMatrix.needsUpdate=true
  })
  for(let i=0;i<9;i++){
   const x=start+2+rand()*10,z=rand()*33-16,s=i%3?.62:.42
   place(rock,0xfff6dc,x,s,z,s*.79,s*.76,s*1.2)
   flock.push({x,z,s,dir:i%2?1:-1})
   place(shadow,0x6a9144,x,.06,z,s,s*1.55,1,-Math.PI/2)
   for(const a of [-1,1])for(const b of [-1,1])
    block(0x4c3932,x+a*s*.39,s*.35,z+b*s*.63,.1,s*.7,.1)
  }
 }
 if((j!==0||side>0)&&kind<8){
  for(let i=-6;i<=6;i++)if(i)block(0x976338,7,.53,i*3,.16,1.1,.16)
  for(const sign of [-1,1]){
   stop(7,sign*10.5,.1,7.6,true)
   for(const y of [.42,.87])block(0xc28a52,7,y,sign*10.5,.1,.12,15)
  }
 }
 for(let i=0;i<12;i++){
  const x=44+rand()*(treeLimit-44),z=rand()*40-20,h=3+rand()*5
  block(wood,x,h*.28,z,.35,h*.56,.35)
  place(leaf,i%3?0x527932:0x9ba533,x,h*.7,z,1.6,h*.48,1.5)
 }
 if(village){
  for(let i=0;i<5;i++){
   const x=33+rand()*9,z=i*7.6-15,h=3+rand()*2
   stop(x,z,2.55,2.8)
   block(i%2?cream:0xf0ad75,x,h/2,z,5,h,5.6)
   for(const sign of [-1,1]){
    block(i%3?clay:0x3c5960,x+sign*1.4,h+.66,z,3.36,.3,6.3,0,0,-side*sign*.52)
    block(0x344953,x-2.52,h*.61,z+sign*1.65,.12,1.26,.91)
   }
   block(wood,x-2.55,1,z,.16,2,1.13)
   block(0x995442,x+1,h+1.62,z+1.6,.6,2.2,.62)
   // Fill the triangular ends of the roof.
   for(let n=0;n<6;n++)block(cream,x,h+.06+n*.235,z,4.25-n*.76,.25,5.6)
  }
 }
 if(mill){
  stop(32,4,2,2)
  place(tower,cream,32,3,4,1,1,1)
  place(roof,clay,32,7.1,4,1,1,1)
  block(wood,30.2,1,4,.3,2,1)
  const wheel=new T.Group()
  wheel.position.set(side*29.8,5.7,4)
  group.add(wheel)
  const [blade,finish]=batch(wheel)
  for(const sign of [-1,1]){
   blade(box,wood,0,sign*2,0,.2,4,.16)
   blade(box,wood,0,0,sign*2,.2,.16,4)
   blade(box,cream,0,sign*2.7,sign*.39,.1,2.7,.72)
   blade(box,cream,0,-sign*.39,sign*2.7,.1,.72,2.7)
  }
  blade(rock,wood,0,0,0,.42,.42,.42)
  finish()
  group.userData.wheel=wheel
 }
 return {kind,open}
}

export function birds(scene){
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.28, 0,0,.28, .52,.1,0, .52,.1,0, 0,0,.28, 1,-.03,.17
 ],3))
 const flock=new T.InstancedMesh(wing,new T.MeshBasicMaterial({color:0x383c4a,side:T.DoubleSide}),14)
 flock.frustumCulled=false
 scene.add(flock)
 const pose=new T.Object3D()
 flock.visible=false
 let nextFlight=0,start,direction,drift,speed,altitude
 return (time,meters)=>{
  if(time<nextFlight)return
  if(!flock.visible){
   // Anchor the crossing once. Walking or stopping cannot drag a flock along.
   flock.position.z=-meters-40-Math.random()*21
   direction=Math.random()<.5?-1:1
   drift=Math.random()*5-2.5
   speed=8+Math.random()*5
   altitude=14+Math.random()*5
   start=time
   flock.count=2*(2+Math.floor(Math.random()*6))
   flock.visible=true
  }
  const travel=(time-start)*speed-115
  if(travel>130){
   flock.visible=false
   nextFlight=time+12+Math.random()*25
   return
  }
  const heading=Math.atan2(-direction*speed,-drift)
  for(let i=0;i<flock.count/2;i++){
   const row=Math.ceil(i/2)
   const x=travel-row*2.2+.45*Math.sin(time*.76+i)
   const z=drift*x/speed+(i%2?1:-1)*row*2.65
   const y=altitude+.55*Math.sin(time*.83+i)+i*.23+12*T.MathUtils.smoothstep(Math.abs(x),35,75)
   pose.position.set(direction*x,y,z)
   const flutter=Math.sin(time*(14+i*.31)+i)*.58
   const glide=T.MathUtils.smoothstep(Math.sin(time*1.7+i*.6),-.6,.4)
   for(let k=0;k<2;k++){
    const side=k?1:-1
    pose.rotation.set(0,heading,side*(.12+flutter*glide),'YXZ')
    pose.scale.set(side,1,1)
    pose.updateMatrix()
    flock.setMatrixAt(i*2+k,pose.matrix)
   }
  }
  flock.instanceMatrix.needsUpdate=true
 }
}
